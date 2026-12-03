export const site = {
  name: "Rohith Kannan",
  fullName: "S. Rohith Kannan",
  first: "Rohith",
  last: "Kannan",
  heroName: "Rohith Kannan S",
  title: "Biotechnologist & Product Engineer",
  roles: ["Biotechnologist", "Product Engineer", "AI-Native GTM Engineer", "Startup Founder"],
  city: "Madurai",
  region: "Tamil Nadu, India",
  positioning: "I design and build health, nutrition and fitness products where life science meets modern software.",
  email: "rohithkannan362@gmail.com",
  phone: "+91 80724 93945",
  phoneHref: "tel:+918072493945",
  whatsapp: "https://wa.me/918072493945",
  resume: "/resume.pdf",
  url: "https://rohith-portfolio-lovat-three.vercel.app",
  socials: [
    { label: "GitHub", href: "https://github.com/rohithkannan362-rk" },
    { label: "LinkedIn", href: "https://linkedin.com/in/rohith-kannan-535712288" },
  ],
  about: {
    heading: "Science-trained. *Product-minded.*",
    intro:
      "I'm a B.Tech Biotechnology student at Sethu Institute of Technology and the founder behind NutriTamil and OLIVA. I turn real problems in health and wellness into shipped, full-stack products.",
    body: [
      "My lab work, from food composition analysis at Agro Food Trade Center to clinical diagnostics at Grace Kennet Hospital, taught me to be rigorous with data and careful with the people it describes.",
      "On the product side I own the whole loop: discovery, architecture, React and TypeScript front ends, Firebase and Supabase back ends, AI integration with Gemini and Groq, and the go-to-market that follows.",
    ],
    focus: ["Health-tech & nutrition", "Full-stack product engineering", "Applied AI", "Founding & go-to-market"],
  },
  stats: [
    { value: 6, label: "Products shipped" },
    { value: 2, label: "Startups founded" },
    { value: 2, label: "Lab internships" },
  ],
} as const;

export type Site = typeof site;
