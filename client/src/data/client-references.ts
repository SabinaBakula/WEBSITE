export type ClientReference = {
  id: string;
  client: string;
  category: string;
  companyNote?: string;
  quote: string;
  author: string;
  role: string;
  context?: string;
  url: string;
  linkedinUrl?: string;
  linkedinSearchUrl?: string;
};

// Short verbatim excerpts from the recommendations supplied by Sabina.
// All original passages are already in English. Roles are historical, not
// assertions about current employment. Do not publish contact details or scans.
export const clientReferences: ClientReference[] = [
  {
    id: "conscia-nil",
    client: "NIL — part of Conscia",
    category: "Technical content",
    quote: "She always delivers her documents on time and she is a very responsive person.",
    author: "Uršula Grošelj",
    role: "Head of Marketing",
    context: "NIL · Role at the time of the recommendation",
    url: "https://nil.com/en/",
    linkedinUrl: "https://www.linkedin.com/in/ursula-groselj",
  },
  {
    id: "creaplus",
    client: "CREAplus",
    category: "Technical documentation",
    quote: "I would definitely recommend Mrs. Bakula’s services and I also hope we will continue with our cooperation in the future.",
    author: "Uroš Valant",
    role: "Senior IT Manager",
    context: "CREAplus · Technical documentation project",
    url: "https://creaplus.com/",
    linkedinUrl: "https://www.linkedin.com/in/uro%C5%A1-valant-0107848",
  },
  {
    id: "aviat-networks",
    client: "Aviat Networks",
    category: "Technical writing",
    companyNote: "Collaboration at Telsima, 2006–2008",
    quote: "Sabina is a disciplined and creative person who knows how to respect the deadlines and organize her work to reach the milestones.",
    author: "Robert Vilhar",
    role: "Director of RF Systems at Aviat Networks",
    context: "Personal reference on our work at Telsima",
    url: "https://aviatnetworks.com/",
    linkedinUrl: "https://www.linkedin.com/in/robert-vilhar-626bb29",
  },
  {
    id: "kontron",
    client: "Kontron",
    category: "Technical documentation",
    companyNote: "Formerly Iskratel",
    quote: "Her Reference Manuals, Troubleshooting Guides, Installation Guides and other documents have always been delivered on time.",
    author: "Bojan Mohorič",
    role: "Head of Verification & Validation team, BU Digital Solutions",
    context: "Iskratel · Role at the time of the recommendation",
    url: "https://kontron-slovenia.com/",
    linkedinUrl: "https://www.linkedin.com/in/bojan-mohori%C4%8D-aa15962b",
  },
  {
    id: "morela",
    client: "Morela",
    category: "Slovene–English translation",
    companyNote: "Očesni center Morela",
    quote: "Sabina showed an outstanding proficiency in translating from Slovene to English. In my experience working with her, she consistently demonstrated exceptional linguistic skills, cultural understanding, and attention to details.",
    author: "Marko Kemal Puc, Ph.D.",
    role: "CDO · Digital Strategy & Innovation",
    context: "Morela · Role at the time of the recommendation",
    url: "https://www.morela.si/",
    linkedinSearchUrl: "https://www.linkedin.com/search/results/people/?keywords=Marko%20Kemal%20Puc%20Morela",
  },
  {
    id: "nspa",
    client: "NSPA",
    category: "Project documentation",
    companyNote: "NATO Support and Procurement Agency",
    quote: "Always honest, accurate, enthusiastic, professional meeting planned targets and deadlines.",
    author: "Theodoros Galiandras (Theo)",
    role: "Technical Officer · Operations – Deployable Engineering",
    context: "Personal recommendation · NATO project",
    url: "https://www.nspa.nato.int/",
    linkedinUrl: "https://www.linkedin.com/in/theodoros-galiandras-theo-5b87b2128",
  },
];
