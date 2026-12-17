import { useEffect } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import facts from "@/data/facts";

type Certificate = { name: string; year: string | number; credentialUrl?: string };
const certificates = (facts.certifications as readonly unknown[]).filter((item): item is Certificate => {
  const cert = item as Partial<Certificate>;
  return Boolean(cert.name && cert.year);
});

export default function CertificationsSection() {
  useEffect(() => {
    document.documentElement.classList.toggle("no-certifications", certificates.length === 0);
    return () => document.documentElement.classList.remove("no-certifications");
  }, []);
  if (!certificates.length) return null;
  const groups = { Credentials: certificates };
  return <section id="certifications" className="content-section certifications-section">
    <div className="section-eyebrow">Certifications</div><h2 className="section-heading">Verified <em>Credentials</em></h2>
    {Object.entries(groups).map(([theme, items]) => <div className="certification-group" key={theme}><h3>{theme}</h3><div className="certification-grid">{items.map((certificate) => {
      const credentialUrl = certificate.credentialUrl && certificate.credentialUrl !== "TODO_CONFIRM" ? certificate.credentialUrl : null;
      return <article className="certification-card" key={`${certificate.name}-${certificate.year}`}><CheckCircle2 size={20}/><div><h4>{certificate.name}</h4><p>{certificate.year}</p>{credentialUrl && <a href={credentialUrl} target="_blank" rel="noreferrer">View credential <ExternalLink size={13}/></a>}</div></article>;
    })}</div></div>)}
  </section>;
}
