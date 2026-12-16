import { ArrowUp, Github, Linkedin, Code2 } from "lucide-react";
import facts from "@/data/facts";

export default function FooterSection() {
  return <footer className="site-footer"><a className="footer-name" href="#home">{facts.name}</a><span className="footer-built">Built with React, TypeScript, Vite, Three.js, and Framer Motion.</span><nav aria-label="Footer links"><a href={facts.links.github} target="_blank" rel="noreferrer"><Github size={16}/>GitHub</a><a href={facts.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16}/>LinkedIn</a><a href={`https://leetcode.com/u/${facts.links.leetcode}/`} target="_blank" rel="noreferrer"><Code2 size={16}/>LeetCode</a></nav><button type="button" className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top <ArrowUp size={15}/></button></footer>;
}
