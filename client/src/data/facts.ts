const facts = {
  person: {
    name: "Kanishka Arde",
    degree: "B.E. Electronics & Telecommunication Engineering",
    institution: "I2IT Pune",
    graduationYear: 2027,
    target: "AI/ML engineering roles",
    background: "hardware/IoT/embedded systems",
    links: {
      github: "https://github.com/kanishkaaa13",
      linkedin: "https://www.linkedin.com/in/kanishka-arde-345b9b287",
      leetcode: "https://leetcode.com/u/Kanishkaaa_13/",
      email: "kanishkaarde99@gmail.com",
      location: "Pune, Maharashtra, India",
    },
  },
  hero: {
    eyebrow: "ELECTRONICS & TELECOMMUNICATIONS ENGINEER",
    subtitle: "ARTIFICIAL INTELLIGENCE & EMBEDDED SYSTEMS",
    tagline: "Building AI systems that sense, understand, and act in the physical world.",
  },
  projects: [
    {
      id: "project-medibot",
      name: "MediBot",
      status: "Simulation stage",
      description: "Hospital delivery robot project; currently at the Webots 3D simulation stage.",
      tags: ["Computer Vision", "AprilTag", "A* Planning", "Webots"],
      featured: true,
    },
    {
      id: "project-exoseekers",
      name: "ExoSeekers",
      status: null,
      description: "Exoplanet transit detection pipeline that surfaced 63 prime targets from a single TESS sector.",
      tags: ["TESS", "BLS / TLS", "1D CNN", "XGBoost"],
      featured: true,
    },
  ],
} as const;

export default facts;
