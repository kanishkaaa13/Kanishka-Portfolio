import { useEffect } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import facts from "@/data/facts";

type Certificate = { title: string; issuer: string; year: string | number; theme?: string; credentialUrl?: string; credentialId?: string };
const certificates = (facts.certifications as readonly unknown[]).filter((item): item is Certificate => {
  const cert = item as Partial<Certificate>;
  return Boolean(cert.title && cert.issuer && cert.year && (cert.credentialUrl || cert.credentialId));
});

export default function CertificationsSection() {
  useEffect(() => {
    document.documentElement.classList.toggle("no-certifications", certificates.length === 0);
    return () => document.documentElement.classList.remove("no-certifications");
  }, []);
  if (!certificates.length) return null;
  const groups = certificates.reduce<Record<string, Certificate[]>>((result, certificate) => {
    const theme = certificate.theme || "Credentials";
    (result[theme] ??= []).push(certificate);
    return result;
  }, {});
  return <section id="certifications" className="content-section certifications-section">
    <div className="section-eyebrow">Certifications</div><h2 className="section-heading">Verified <em>Credentials</em></h2>
    {Object.entries(groups).map(([theme, items]) => <div className="certification-group" key={theme}><h3>{theme}</h3><div className="certification-grid">{items?.map((certificate) => <article className="certification-card" key={`${certificate.title}-${certificate.year}`}><CheckCircle2 size={20}/><div><h4>{certificate.title}</h4><p>{certificate.issuer} · {certificate.year}</p>{certificate.credentialUrl ? <a href={certificate.credentialUrl} target="_blank" rel="noreferrer">View credential <ExternalLink size={13}/></a> : <span className="credential-id">Credential ID: {certificate.credentialId}</span>}</div></article>)}</div></div>)}
  </section>;
}
