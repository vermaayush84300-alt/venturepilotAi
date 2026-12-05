const API_SUFFIX = "/api/v1/assistant/chat";
const STORAGE_CHAT = "venturepilotExtensionChat";
const STORAGE_API = "venturepilotBackendUrl";
const STORAGE_APP = "venturepilotWebsiteUrl";
const STORAGE_TOKEN = "venturepilotAccessToken";
const messagesEl = document.getElementById("messages");
const statusEl = document.getElementById("status");
const promptEl = document.getElementById("prompt");
const sendButton = document.getElementById("send");
let chat = [];
let pageContext = null;
let busy = false;

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#be123c" : "#64748b";
}

function renderChat() {
  messagesEl.replaceChildren();
  for (const message of chat) {
    const node = document.createElement("article");
    node.className = `bubble ${message.role}`;
    node.textContent = message.content;
    if (message.role === "assistant") {
      const copy = document.createElement("button");
      copy.className = "secondary";
      copy.textContent = "Copy";
      copy.addEventListener("click", () => navigator.clipboard.writeText(message.content));
      node.append(document.createElement("br"), copy);
    }
    messagesEl.append(node);
  }
  messagesEl.scrollTop = messagesEl.scrollHeight;
  chrome.storage.local.set({ [STORAGE_CHAT]: chat });
}

async function backendUrl() {
  const { [STORAGE_API]: saved } = await chrome.storage.local.get(STORAGE_API);
  return saved || "http://localhost:8000";
}

async function saveBackend() {
  const value = document.getElementById("backendUrl").value.trim().replace(/\/$/, "");
  let url;
  try { url = new URL(value); } catch { setStatus("Enter a valid backend URL.", true); return; }
  if (!['https:', 'http:'].includes(url.protocol) || (url.protocol === "http:" && !['localhost', '127.0.0.1'].includes(url.hostname))) {
    setStatus("Use HTTPS for a deployed backend. HTTP is allowed only for localhost.", true); return;
  }
  const granted = await chrome.permissions.request({ origins: [`${url.origin}/*`] });
  if (!granted) { setStatus("Chrome did not grant access to this backend URL.", true); return; }
  const appValue = document.getElementById("websiteUrl").value.trim().replace(/\/$/, "");
  let appUrl;
  try { appUrl = new URL(appValue); } catch { setStatus("Enter a valid StartupPilot website URL.", true); return; }
  if (!['https:', 'http:'].includes(appUrl.protocol) || (appUrl.protocol === "http:" && !['localhost', '127.0.0.1'].includes(appUrl.hostname))) {
    setStatus("Use HTTPS for a deployed website. HTTP is allowed only for localhost.", true); return;
  }
  const token = document.getElementById("authToken").value.trim();
  await chrome.storage.local.set({ [STORAGE_API]: url.origin, [STORAGE_APP]: appUrl.origin, [STORAGE_TOKEN]: token });
  document.getElementById("openWebsite").href = appUrl.origin;
  setStatus("Backend saved. Page analysis uses the local assistant model configured on that backend.");
}

async function readCurrentPage() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !tab.url || !/^https?:/.test(tab.url)) throw new Error("Open a regular webpage to analyze it.");
  const [result] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const clone = document.body.cloneNode(true);
      clone.querySelectorAll("nav,header,footer,aside,script,style,noscript,form,[role=navigation],[aria-hidden=true]").forEach((node) => node.remove());
      const selected = window.getSelection()?.toString().slice(0, 12000) || "";
      return { title: document.title, url: location.href, selected_text: selected, content: (clone.innerText || "").replace(/\s+/g, " ").slice(0, 16000) };
    },
  });
  if (!result?.result) throw new Error("Chrome could not read this page. Try a regular website tab.");
  pageContext = result.result;
  document.getElementById("pageTitle").textContent = `${pageContext.title || "Untitled page"} — ${pageContext.url}`;
  document.getElementById("pageBadge").textContent = "Ready to analyze";
  return pageContext;
}

async function ask(question, context = pageContext) {
  if (busy) return;
  const root = await backendUrl();
  const { [STORAGE_TOKEN]: token } = await chrome.storage.local.get(STORAGE_TOKEN);
  busy = true;
  sendButton.disabled = true;
  chat.push({ role: "user", content: question });
  renderChat();
  setStatus("Waiting for the local StartupPilot assistant…");
  try {
    const response = await fetch(`${root}${API_SUFFIX}`, {
      method: "POST", headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        message: question,
        history: chat.slice(-13, -1),
        page_context: context,
      }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = typeof body.detail === "string" ? body.detail : body.detail?.message;
      throw new Error(detail || `Backend request failed (${response.status}).`);
    }
    chat.push({ role: "assistant", content: body.reply });
    setStatus(`Answered with local model ${body.model || "Ollama"}.`);
  } catch (error) {
    chat.push({ role: "assistant", content: `Request failed: ${error.message}` });
    setStatus(error.message || "Connection failed.", true);
  } finally {
    busy = false;
    sendButton.disabled = false;
    renderChat();
  }
}

document.getElementById("saveBackend").addEventListener("click", saveBackend);
document.getElementById("openWebsite").addEventListener("click", async (event) => {
  event.preventDefault();
  const { [STORAGE_APP]: app } = await chrome.storage.local.get(STORAGE_APP);
  chrome.tabs.create({ url: app || "http://localhost:3000" });
});
document.querySelectorAll("[data-action]").forEach((button) => button.addEventListener("click", async () => {
  try {
    const context = await readCurrentPage();
    const task = {
      summarize: "Summarize this webpage. Separate its main claim from supporting details and mention uncertainty.",
      selection: context.selected_text ? "Explain the selected text in plain language and relate it to the surrounding page." : "No text is selected. Ask me to select text and retry.",
      "key-points": "Extract the most useful key points from this webpage as a concise bullet list.",
      notes: "Turn this webpage into concise, organized notes with a short title and actionable takeaways.",
    }[button.dataset.action];
    if (button.dataset.action === "selection" && !context.selected_text) { setStatus(task, true); return; }
    await ask(task, context);
  } catch (error) { setStatus(error.message || "Could not read this page.", true); }
}));
document.getElementById("chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const value = promptEl.value.trim();
  if (!value || busy) return;
  promptEl.value = "";
  void ask(value);
});
document.getElementById("clearChat").addEventListener("click", () => { chat = []; renderChat(); setStatus("Chat history cleared."); });
document.getElementById("clearPage").addEventListener("click", () => {
  pageContext = null;
  document.getElementById("pageTitle").textContent = "Page details are read only after you choose an analysis action.";
  document.getElementById("pageBadge").textContent = "Not analyzed";
  setStatus("Page context cleared. Follow-ups will not include webpage content.");
});

(async () => {
  const saved = await chrome.storage.local.get([STORAGE_CHAT, STORAGE_API, STORAGE_APP, STORAGE_TOKEN]);
  chat = Array.isArray(saved[STORAGE_CHAT]) ? saved[STORAGE_CHAT] : [];
  document.getElementById("backendUrl").value = saved[STORAGE_API] || "http://localhost:8000";
  document.getElementById("websiteUrl").value = saved[STORAGE_APP] || "http://localhost:3000";
  document.getElementById("authToken").value = saved[STORAGE_TOKEN] || "";
  document.getElementById("openWebsite").href = saved[STORAGE_APP] || "http://localhost:3000";
  renderChat();
  if (saved[STORAGE_API]) setStatus("Backend URL configured. Choose a page action to send page text.");
})();
