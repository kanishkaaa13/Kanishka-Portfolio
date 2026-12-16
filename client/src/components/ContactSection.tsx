import { FormEvent, useState } from "react";
import { Check, Copy, Github, Linkedin, Mail, MapPin, Code2, Send } from "lucide-react";
import facts from "@/data/facts";

const formEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT as string | undefined;
export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(facts.links.email);
    } catch {
      const field = document.createElement("textarea"); field.value = facts.links.email; field.style.position = "fixed"; field.style.opacity = "0"; document.body.appendChild(field); field.select(); document.execCommand("copy"); field.remove();
    }
    setCopied(true); window.setTimeout(() => setCopied(false), 1800);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus(null);
    if (!formEndpoint || !/^https:\/\/formspree\.io\/f\/[\w-]+$/.test(formEndpoint)) { setStatus({ kind: "error", message: "The contact form is not configured yet. Email me directly using the address shown." }); return; }
    setLoading(true);
    try {
      const response = await fetch(formEndpoint, { method: "POST", body: new FormData(event.currentTarget), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Form submission failed");
      event.currentTarget.reset(); setStatus({ kind: "success", message: "Thanks for reaching out. Your message was sent." });
    } catch { setStatus({ kind: "error", message: "Your message could not be sent. Please try again or email me directly." }); }
    finally { setLoading(false); }
  }
  const contacts = [
    { label: "Email", value: facts.links.email, href: `mailto:${facts.links.email}`, icon: Mail },
    { label: "GitHub", value: "GitHub profile", href: facts.links.github, icon: Github },
    { label: "LinkedIn", value: "LinkedIn profile", href: facts.links.linkedin, icon: Linkedin },
    { label: "LeetCode", value: facts.links.leetcode, href: `https://leetcode.com/u/${facts.links.leetcode}/`, icon: Code2 },
    { label: "Location", value: facts.links.location, icon: MapPin },
  ];
  return <section id="contact" className="content-section contact-section">
    <div className="section-eyebrow">Contact</div><h2 className="section-heading">Let’s <em>Connect</em></h2>
    <p className="contact-intro">I’m open to conversations about AI, embedded systems, and robotics.</p>
    <div className="contact-layout"><div className="contact-cards">{contacts.map(({ label, value, href, icon: Icon }) => <article className="contact-card" key={label}><span className="contact-card-icon"><Icon size={18}/></span><div><small>{label}</small>{href ? <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">{value}</a> : <span>{value}</span>}</div>{label === "Email" && <button type="button" className="copy-email" onClick={copyEmail} aria-label="Copy email address">{copied ? <Check size={17}/> : <Copy size={17}/>}</button>}</article>)}</div>
      <form className="contact-form" onSubmit={submit}>
        <label htmlFor="contact-name">Name</label><input id="contact-name" name="name" autoComplete="name" required maxLength={100}/>
        <label htmlFor="contact-email">Email</label><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254}/>
        <label htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" required minLength={10} maxLength={5000} rows={5}/>
        <div className="contact-honeypot" aria-hidden="true"><label htmlFor="contact-website">Leave this field empty</label><input id="contact-website" name="_gotcha" tabIndex={-1} autoComplete="off"/></div>
        <button className="contact-submit" type="submit" disabled={loading}>{loading ? "Sending…" : <>Send Message <Send size={16}/></>}</button>
        {status && <p className={`contact-form-status ${status.kind}`} role="status">{status.message}</p>}
        {!formEndpoint && <p className="form-setup-note">To enable delivery, set <code>VITE_FORMSPREE_ENDPOINT</code> in the client environment.</p>}
      </form>
    </div>
    {copied && <div className="copy-toast" role="status">Copied!</div>}
  </section>;
}
