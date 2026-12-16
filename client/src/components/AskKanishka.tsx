import { FormEvent, useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";

const endpoint = (import.meta.env.VITE_CHAT_API_URL as string | undefined) || "http://localhost:8000/ask";
type Message = { role: "assistant" | "user"; text: string };
export default function AskKanishka() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", text: "Hi! Ask me about Kanishka’s education, projects, skills, or hackathons." }]);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [messages, loading]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const text = question.trim(); if (!text || loading) return;
    setQuestion(""); setMessages((current) => [...current, { role: "user", text }]); setLoading(true);
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: text }) });
      const data = await response.json() as { answer?: string; detail?: string };
      if (!response.ok) throw new Error(data.detail || "The chat service is temporarily unavailable.");
      setMessages((current) => [...current, { role: "assistant", text: data.answer || "I don't have that information. You can email me at kanishkaarde99@gmail.com." }]);
    } catch (error) { setMessages((current) => [...current, { role: "assistant", text: error instanceof Error ? error.message : "I couldn't reach the chat service. You can email me at kanishkaarde99@gmail.com." }]); }
    finally { setLoading(false); }
  }
  return <div className="ask-widget">
    {open && <section className="ask-panel" aria-label="Ask Kanishka chat"><header><div><strong>Ask Kanishka</strong><small>Answers from portfolio facts</small></div><button type="button" onClick={() => setOpen(false)} aria-label="Close chat"><X size={18}/></button></header><div className="ask-messages" ref={listRef} aria-live="polite">{messages.map((message, index) => <p key={`${message.role}-${index}`} className={`ask-message ${message.role}`}>{message.text}</p>)}{loading && <p className="ask-message assistant">Looking that up…</p>}</div><form className="ask-form" onSubmit={submit}><label className="sr-only" htmlFor="ask-question">Ask a question</label><input id="ask-question" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={500} placeholder="Ask about projects…"/><button type="submit" disabled={!question.trim() || loading} aria-label="Send question"><Send size={16}/></button></form></section>}
    <button className="ask-launcher" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Close Ask Kanishka" : "Ask Kanishka"}>{open ? <X size={21}/> : <><MessageCircle size={20}/><span>Ask Kanishka</span></>}</button>
  </div>;
}
