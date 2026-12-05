"use client";

import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { API_BASE_URL } from "@/services/api";
import { Bot, Check, Copy, MessageSquarePlus, Pencil, RefreshCw, Send, Square, Trash2 } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string; createdAt: string };
type Conversation = { id: string; title: string; updatedAt: string; messages: ChatMessage[] };
const STORAGE_KEY = "venturepilot_assistant_conversations";

function inlineMarkdown(text: string): ReactNode[] {
  const tokenPattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  return text.split(tokenPattern).filter(Boolean).map((token, index) => {
    if (token.startsWith("**")) return <strong key={index}>{token.slice(2, -2)}</strong>;
    if (token.startsWith("*")) return <em key={index}>{token.slice(1, -1)}</em>;
    if (token.startsWith("`")) return <code key={index} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.9em]">{token.slice(1, -1)}</code>;
    const link = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noreferrer" className="text-indigo-700 underline">{link[1]}</a>;
    return token;
  });
}

function Markdown({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let code: string[] | null = null;
  const flushList = () => {
    if (list.length) blocks.push(<ul key={`list-${blocks.length}`} className="my-2 list-disc space-y-1 pl-5">{list.map((item, i) => <li key={i}>{inlineMarkdown(item)}</li>)}</ul>);
    list = [];
  };
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      flushList();
      if (code === null) code = [];
      else {
        blocks.push(<pre key={`code-${blocks.length}`} className="my-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-100"><code>{code.join("\n")}</code></pre>);
        code = null;
      }
      continue;
    }
    if (code !== null) { code.push(line); continue; }
    const bullet = line.match(/^\s*(?:[-*]|\d+\.)\s+(.+)/);
    if (bullet) { list.push(bullet[1]); continue; }
    flushList();
    if (!line.trim()) continue;
    const heading = line.match(/^(#{1,3})\s+(.+)/);
    if (heading) {
      const Tag = `h${heading[1].length}` as "h1" | "h2" | "h3";
      blocks.push(<Tag key={`heading-${blocks.length}`} className="mb-1 mt-3 font-semibold text-slate-900">{inlineMarkdown(heading[2])}</Tag>);
    } else {
      blocks.push(<p key={`p-${blocks.length}`} className="my-1.5">{inlineMarkdown(line)}</p>);
    }
  }
  flushList();
  if (code !== null) blocks.push(<pre key="code-open" className="my-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-100"><code>{code.join("\n")}</code></pre>);
  return <div className="text-sm leading-6 text-slate-700">{blocks}</div>;
}

export default function AssistantPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const controller = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const active = useMemo(() => conversations.find((item) => item.id === activeId), [conversations, activeId]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved) && saved.length) {
        setConversations(saved);
        setActiveId(saved[0].id);
      }
    } catch { localStorage.removeItem(STORAGE_KEY); }
    setHistoryLoaded(true);
  }, []);

  useEffect(() => { if (historyLoaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations)); }, [conversations, historyLoaded]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.messages.length, loading]);
  useEffect(() => {
    const clearHistory = () => { controller.current?.abort(); setConversations([]); setActiveId(""); setError(""); };
    window.addEventListener("venturepilot:clear-assistant-history", clearHistory);
    return () => window.removeEventListener("venturepilot:clear-assistant-history", clearHistory);
  }, []);

  const createConversation = () => {
    const item: Conversation = { id: crypto.randomUUID(), title: "New conversation", updatedAt: new Date().toISOString(), messages: [] };
    setConversations((prev) => [item, ...prev]);
    setActiveId(item.id);
    setError("");
    return item;
  };

  const send = async (text: string, retry = false, target: Conversation | undefined = active) => {
    if (!target || !text.trim() || loading) return;
    const before = target.messages;
    const history = retry && before.at(-1)?.role === "assistant" ? before.slice(0, -1) : before;
    const userMessages = history.filter((message) => message.role === "user");
    const title = userMessages.length === 0 ? text.trim().slice(0, 48) : target.title;
    const withQuestion = retry ? history : [...history, { role: "user" as const, content: text.trim(), createdAt: new Date().toISOString() }];
    setError("");
    setConversations((prev) => prev.map((item) => item.id === target.id ? { ...item, title, messages: withQuestion, updatedAt: new Date().toISOString() } : item));
    setLoading(true);
    const abortController = new AbortController();
    controller.current = abortController;
    try {
      const response = await fetch(`${API_BASE_URL}/assistant/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(localStorage.getItem("vp_access_token") ? { Authorization: `Bearer ${localStorage.getItem("vp_access_token")}` } : {}),
        },
        signal: abortController.signal,
        body: JSON.stringify({
          message: text.trim(),
          history: history.slice(-12).map(({ role, content }) => ({ role, content })),
          response_style: localStorage.getItem("vp_ai_response_style") || "balanced",
          model: localStorage.getItem("vp_ai_model") || undefined,
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = typeof body.detail === "string" ? body.detail : body.detail?.message;
        throw new Error(detail || `AI request failed (${response.status}).`);
      }
      const reply: ChatMessage = { role: "assistant", content: body.reply, createdAt: new Date().toISOString() };
      setConversations((prev) => prev.map((item) => item.id === target.id ? { ...item, messages: [...withQuestion, reply], updatedAt: new Date().toISOString() } : item));
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "The AI request failed.");
    } finally {
      if (controller.current === abortController) controller.current = null;
      setLoading(false);
    }
  };

  const submit = (event: FormEvent) => { event.preventDefault(); const text = input.trim(); if (!text) return; setInput(""); const target = active || createConversation(); void send(text, false, target); };
  const rename = (item: Conversation) => { const name = window.prompt("Conversation name", item.title); if (name?.trim()) setConversations((prev) => prev.map((c) => c.id === item.id ? { ...c, title: name.trim().slice(0, 80) } : c)); };
  const deleteConversation = (id: string) => { const next = conversations.filter((item) => item.id !== id); setConversations(next); if (activeId === id) setActiveId(next[0]?.id || ""); };
  const copy = async (message: ChatMessage) => { await navigator.clipboard.writeText(message.content); setCopied(message.createdAt); setTimeout(() => setCopied(""), 1200); };
  const regenerate = () => { const lastUser = [...(active?.messages || [])].reverse().find((item) => item.role === "user"); if (lastUser) void send(lastUser.content, true); };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-7xl flex-col gap-5 lg:flex-row">
      <aside className="w-full shrink-0 rounded-2xl border border-slate-200 bg-white p-3 lg:w-72">
        <div className="mb-3 flex items-center justify-between px-1">
          <h2 className="font-semibold text-slate-900">Conversations</h2>
          <button onClick={createConversation} aria-label="New conversation" className="rounded-lg p-2 text-indigo-700 hover:bg-indigo-50"><MessageSquarePlus size={18}/></button>
        </div>
        <div className="max-h-48 space-y-1 overflow-y-auto lg:max-h-[65vh]">
          {conversations.map((item) => <div key={item.id} className={`group flex items-center gap-1 rounded-xl ${activeId === item.id ? "bg-indigo-50" : "hover:bg-slate-50"}`}>
            <button onClick={() => { setActiveId(item.id); setError(""); }} className="min-w-0 flex-1 px-3 py-2 text-left text-sm text-slate-700"><span className="block truncate">{item.title}</span><span className="text-[11px] text-slate-400">{item.messages.length} messages</span></button>
            <button title="Rename" onClick={() => rename(item)} className="rounded p-1.5 text-slate-400 hover:text-indigo-700"><Pencil size={14}/></button>
            <button title="Delete" onClick={() => deleteConversation(item.id)} className="mr-1 rounded p-1.5 text-slate-400 hover:text-red-600"><Trash2 size={14}/></button>
          </div>)}
          {!conversations.length && <p className="px-2 py-4 text-xs text-slate-500">Your saved conversations will appear here.</p>}
        </div>
      </aside>

      <section className="flex min-h-[68vh] min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Bot size={21}/></span>
          <div><h1 className="font-semibold text-slate-900">StartupPilot AI Assistant</h1><p className="text-xs text-slate-500">Startup planning with your Gemini configuration</p></div>
        </header>
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {!active?.messages.length && <div className="mx-auto max-w-2xl py-10 text-center"><h2 className="text-xl font-semibold text-slate-900">What are you working on?</h2><p className="mt-2 text-sm text-slate-500">Ask about your market, business plan, finances, risks, or next steps.</p><div className="mt-6 flex flex-wrap justify-center gap-2">{["Help me size my market", "Review my startup idea", "Draft a 90-day roadmap", "Explain startup unit economics"].map((prompt) => <button key={prompt} onClick={() => { if (!active) createConversation(); setInput(prompt); }} className="rounded-full border border-slate-200 px-3 py-2 text-xs text-slate-700 hover:border-indigo-300 hover:bg-indigo-50">{prompt}</button>)}</div></div>}
          {active?.messages.map((message) => <article key={message.createdAt} className={`group relative rounded-2xl p-4 ${message.role === "user" ? "ml-auto max-w-[90%] bg-indigo-600 text-white sm:max-w-[75%]" : "mr-auto max-w-[95%] bg-slate-50 sm:max-w-[88%]"}`}>
            {message.role === "assistant" ? <Markdown content={message.content}/> : <p className="whitespace-pre-wrap text-sm leading-6">{message.content}</p>}
            {message.role === "assistant" && <div className="mt-2 flex gap-2"><button title="Copy answer" onClick={() => void copy(message)} className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-indigo-700">{copied === message.createdAt ? <Check size={15}/> : <Copy size={15}/>}</button></div>}
          </article>)}
          {loading && <div className="text-sm text-slate-500">Thinking through your question…</div>}
          {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</div>}
          <div ref={endRef}/>
        </div>
        <div className="border-t border-slate-100 p-3 sm:p-4">
          {active?.messages.some((m) => m.role === "user") && !loading && <button onClick={regenerate} className="mb-2 inline-flex items-center gap-1.5 px-2 text-xs text-slate-500 hover:text-indigo-700"><RefreshCw size={13}/> Regenerate last answer</button>}
          <form onSubmit={submit} className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 focus-within:border-indigo-300">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} rows={2} maxLength={4000} placeholder="Ask a startup question…" className="max-h-36 min-h-11 flex-1 resize-y bg-transparent px-2 py-2 text-sm outline-none" aria-label="Message StartupPilot AI" />
            {loading ? <button type="button" onClick={() => controller.current?.abort()} title="Stop generation" className="rounded-xl bg-slate-900 p-3 text-white"><Square size={16}/></button> : <button disabled={!input.trim()} title="Send message" className="rounded-xl bg-indigo-600 p-3 text-white hover:bg-indigo-700 disabled:opacity-40"><Send size={16}/></button>}
          </form>
          <p className="mt-2 text-center text-[11px] text-slate-400">AI responses can be wrong. Verify important estimates and decisions.</p>
        </div>
      </section>
    </div>
  );
}
