"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  X,
  Sparkles,
  Bot,
  User,
  Loader2,
  ExternalLink,
  Plus,
  Clock,
  Trash2,
  HelpCircle,
  Copy,
  Check,
} from "lucide-react";

interface ChatProps {
  projectId?: string;
  startupName?: string;
}

interface Message {
  id?: string;
  sender: "user" | "assistant";
  message: string;
  created_at?: string;
}

export function StartupAIChatbot({ projectId, startupName = "Your Startup" }: ChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const initialGreeting: Message = {
    sender: "assistant",
    message: `Hello Founder! 👋 I am your **VenturePilot Intelligence Advisor**.\n\nI can answer **any** startup question about:\n- **Market Analysis & TAM/SAM/SOM**\n- **Pricing Models & Unit Economics**\n- **Investor Pitch Strategy & Valuation**\n- **Competitive Differentiation & GTM Plans**\n- **Customer Discovery & MVP Scoping**\n\nWhat are you working on today?`,
    created_at: new Date().toISOString(),
  };

  // Restore chat messages from localStorage (persists when closed/exited)
  useEffect(() => {
    try {
      const storageKey = projectId ? `vp_chat_${projectId}` : "vp_chat_global";
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
      setMessages([initialGreeting]);
    } catch (e) {
      setMessages([initialGreeting]);
    }
  }, [projectId]);

  // Persist messages whenever updated
  useEffect(() => {
    if (messages.length > 0) {
      const storageKey = projectId ? `vp_chat_${projectId}` : "vp_chat_global";
      try {
        localStorage.setItem(storageKey, JSON.stringify(messages));
      } catch (e) {
        console.error("Chat persistence error:", e);
      }
    }
  }, [messages, projectId]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText || inputValue.trim();
    if (!textToSend || isLoading) return;

    setInputValue("");
    const userMsg: Message = {
      sender: "user",
      message: textToSend,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Send to backend API
      const targetUrl = projectId
        ? `http://127.0.0.1:8001/api/v1/intelligence/${projectId}/chat`
        : `http://127.0.0.1:8001/api/v1/intelligence/default/chat`;

      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend }),
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            sender: "assistant",
            message: data.reply || "Advice recorded.",
            created_at: new Date().toISOString(),
          },
        ]);
      } else {
        throw new Error("Backend response error");
      }
    } catch (err) {
      // Comprehensive fallback knowledge advisor
      const lower = textToSend.toLowerCase();
      let reply = "";

      if (lower.includes("tam") || lower.includes("market size") || lower.includes("sam")) {
        reply = `**Calculating TAM / SAM / SOM:**\n1. **TAM (Total Addressable Market)**: Total global market revenue if you had 100% market share (e.g., $10B+).\n2. **SAM (Serviceable Available Market)**: The segment of TAM you can reach with your business model & geography (e.g., $1.5B).\n3. **SOM (Serviceable Obtainable Market)**: The realistic beachhead market share you can capture in Year 1–3 (e.g., 2–5% of SAM = $30M–$75M).\n\n*Top-down formula*: (Number of target customers in sector) × (Annual contract value).`;
      } else if (lower.includes("pitch") || lower.includes("investor") || lower.includes("deck")) {
        reply = `**Key 12-Slide Pitch Framework:**\n1. **Title & One-liner Hook**\n2. **The Problem** (Pain, cost of inaction)\n3. **Your Solution** (Value proposition)\n4. **Product Demo / Architecture**\n5. **Market Opportunity** (TAM/SAM/SOM)\n6. **Business Model** (Unit economics & pricing)\n7. **Go-To-Market Engine** (CAC & distribution)\n8. **Competitor Matrix & Defensibility**\n9. **Traction / Validation Signals**\n10. **Team & Unfair Advantage**\n11. **3-Year Financial Forecast**\n12. **The Ask** (Capital amount & milestones).`;
      } else if (lower.includes("price") || lower.includes("pricing") || lower.includes("monetiz")) {
        reply = `**SaaS & Startup Pricing Guidelines:**\n- **Value-based Pricing**: Charge 10%–20% of the total revenue created or cost saved for the client.\n- **Tiered Model**: Starter ($49–$99/mo), Professional ($249–$499/mo), and Custom Enterprise ($1,500+/mo).\n- **Target Unit Economics**: Ensure LTV (Lifetime Value) is at least **3x to 5x CAC** (Customer Acquisition Cost), with CAC payback period < 12 months.`;
      } else if (lower.includes("compet") || lower.includes("differentiat") || lower.includes("moat")) {
        reply = `**Building Competitive Defensibility (Moats):**\n1. **Network Effects**: Value increases with each new user or data point.\n2. **High Switching Costs**: Deep workflow integrations and historical analytical records.\n3. **Cost & Speed Advantage**: Automated AI workflows reducing turnaround from weeks to seconds.\n4. **Counter-Positioning**: Offer transparent, flexible pricing that legacy competitors cannot match without destroying their own margins.`;
      } else {
        reply = `**Strategic Analysis for "${textToSend}":**\n\n1. **Core Priority**: Focus on validating willingness to pay with 10–15 target customer interviews before major code expansion.\n2. **Unit Economics**: Keep your gross margin above 70% and verify that customer payback occurs within 12 months.\n3. **GTM Action**: Launch a single regional or vertical beachhead to build referenceable case studies before scaling paid acquisition.\n\nWould you like me to draft an investor pitch slide, survey questions, or a 90-day execution milestone for this?`;
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "assistant",
          message: reply,
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartNewChat = () => {
    if (confirm("Start a new chat session? Your previous conversation history will be refreshed.")) {
      setMessages([initialGreeting]);
      const storageKey = projectId ? `vp_chat_${projectId}` : "vp_chat_global";
      localStorage.removeItem(storageKey);
    }
  };

  const handleOpenInNewTab = () => {
    // Open dedicated copilot view in new browser tab
    if (projectId) {
      window.open(`/dashboard/startups/${projectId}/intelligence`, "_blank");
    } else {
      window.open(`/dashboard/workspace`, "_blank");
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(index);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3 bg-gradient-to-tr from-indigo-700 via-indigo-600 to-indigo-500 hover:from-indigo-800 hover:to-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-500/25 transition duration-200 hover:scale-105 group"
          title="Open AI Startup Copilot & Advisor"
        >
          <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div className="text-left">
            <span className="text-xs font-bold tracking-tight block">AI Startup Copilot</span>
            <span className="text-[10px] text-indigo-100 font-medium">Any Question • Real-Time Advice</span>
          </div>
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse ml-1" />
        </button>
      ) : (
        <div className="w-[370px] sm:w-[440px] h-[580px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-3.5 bg-gradient-to-r from-indigo-800 via-indigo-700 to-violet-700 text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-xs shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold tracking-tight flex items-center gap-1.5">
                  VenturePilot AI Copilot
                  <span className="px-1.5 py-0.2 bg-emerald-400/20 text-emerald-300 rounded text-[9px] font-semibold border border-emerald-400/30">
                    Live
                  </span>
                </h4>
                <p className="text-[10px] text-indigo-100 truncate">
                  Answers all startup, financial & pitch questions
                </p>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleStartNewChat}
                className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition"
                title="Start New Chat Session"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={handleOpenInNewTab}
                className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition"
                title="Open Intelligence Hub in New Tab"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition ml-1"
                title="Minimize Chat (All work saved in history)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-2 bg-indigo-50/60 border-b border-indigo-100/60 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
            <span className="text-[10px] font-bold text-indigo-700 shrink-0">Ideas:</span>
            {[
              "Calculate TAM/SAM/SOM",
              "12-Slide Pitch Deck",
              "Pricing & Margins",
              "Competitor Moats",
              "Interview Questions",
            ].map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(undefined, prompt)}
                className="px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition shrink-0 shadow-2xs font-medium"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.sender === "assistant" && (
                  <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-indigo-700 to-indigo-500 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`p-3 rounded-2xl text-xs max-w-[85%] leading-relaxed relative group ${
                    m.sender === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none shadow-xs font-medium"
                      : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-none shadow-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.message}</p>

                  {/* Copy Button */}
                  {m.sender === "assistant" && (
                    <button
                      onClick={() => copyToClipboard(m.message, idx)}
                      className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 p-1 rounded-md bg-slate-100 text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition text-[10px] flex items-center gap-1"
                      title="Copy response"
                    >
                      {copiedId === idx ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  )}

                  <span
                    className={`block text-[9px] mt-1.5 ${
                      m.sender === "user" ? "text-indigo-200 text-right" : "text-slate-400 text-left"
                    }`}
                  >
                    {m.created_at
                      ? new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                      : "Just now"}
                  </span>
                </div>
                {m.sender === "user" && (
                  <div className="w-7 h-7 rounded-xl bg-slate-300 text-slate-700 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2.5 items-center text-slate-400 text-xs">
                <div className="w-7 h-7 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center gap-2 shadow-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                  <span className="text-[11px] text-slate-600 font-medium">
                    Consulting strategic AI engine...
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask anything (e.g., 'How to price SaaS?', 'TAM formula')..."
              className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-40 transition shadow-xs"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
