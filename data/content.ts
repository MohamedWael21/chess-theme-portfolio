import type { PieceName } from "@/components/pieces/ChessPiece";
import type { ProjectSlug } from "@/data/projectScreenshots";

const gh = "https://github.com/MohamedWael21";

export type ProjectCategory =
  | "all"
  | "ai-saas"
  | "full-stack"
  | "social"
  | "apps";

export type ProjectItem = {
  readonly slug: ProjectSlug;
  readonly name: string;
  readonly description: string;
  readonly stack: readonly string[];
  readonly repo: string;
  readonly category: Exclude<ProjectCategory, "all">;
  readonly categoryLabel: string;
  readonly piece: PieceName;
  readonly featured: boolean;
  readonly roleNote?: string;
};

export const profile = {
  name: "Mohamed Wael",
  title: "Full-stack developer",
  location: "Cairo, Egypt",
  email: "mohame171819@gmail.com",
  phone: "+20 106 930 4503",
  github: gh,
  linkedin: "https://www.linkedin.com/in/mohamedwael27",
  languages: ["Arabic (native)", "English (proficient)"],
} as const;

export const about = {
  text: "I'm a software developer from Cairo with a Computer Science degree from Cairo University and a 9-month ITI diploma in web and UI development. I enjoy building reliable, scalable backends and RESTful APIs, and turning them into complete web products.",
  facts: [
    { value: "3.81", label: "University GPA" },
    { value: "10", label: "Projects" },
    { value: "9", label: "Months ITI training" },
  ],
} as const;

export const skills = {
  Languages: ["JavaScript", "TypeScript", "Python", "SQL"],
  Frontend: [
    "React",
    "Next.js",
    "Redux",
    "HTML",
    "CSS",
    "Tailwind CSS",
    "Sass",
    "MUI",
    "shadcn/ui",
  ],
  Backend: [
    "Node.js",
    "Express.js",
    "NestJS",
    "Django",
    "Django REST Framework",
    "REST APIs",
    "JWT",
    "OAuth",
    "Swagger",
  ],
  Databases: ["MongoDB", "PostgreSQL", "Redis", "Firebase", "Supabase"],
  AI: ["LangGraph", "RAG", "Vector search"],
  "DevOps and tools": [
    "Docker",
    "Linux",
    "Git",
    "GitHub Actions",
    "CI/CD",
    "Google Cloud",
    "Figma",
  ],
  Engineering: [
    "OOP",
    "Data structures and algorithms",
    "SOLID",
    "Design patterns",
    "Testing with Jest",
    "Agile/Scrum",
  ],
} as const;

export const projects: readonly ProjectItem[] = [
  {
    slug: "naqla-ai",
    name: "Naqla AI",
    description:
      "AI recruitment SaaS. I built its AI layer: RAG matching between candidates and jobs, an HR assistant agent, and background workflows.",
    stack: ["Node.js", "LangGraph", "BullMQ", "Redis", "MongoDB"],
    repo: "https://github.com/RecruitAIApp",
    category: "ai-saas",
    categoryLabel: "AI & SaaS",
    piece: "queen",
    featured: true,
    roleNote: "AI Architecture & Backend",
  },
  {
    slug: "threads-clone",
    name: "Threads Clone",
    description:
      "Social platform with posts, nested replies, search, and communities.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Clerk", "Zod", "MongoDB"],
    repo: `${gh}/threads_clone`,
    category: "social",
    categoryLabel: "Social & Chat",
    piece: "knight",
    featured: true,
    roleNote: "Full-Stack Social App",
  },
  {
    slug: "meeting-scheduler",
    name: "Meeting Scheduler",
    description:
      "Book and manage business meetings with availability rules and secure sign-in.",
    stack: ["Next.js", "shadcn/ui", "Tailwind CSS", "Kinde", "Firebase"],
    repo: `${gh}/MeetingScheduler`,
    category: "ai-saas",
    categoryLabel: "AI & SaaS",
    piece: "rook",
    featured: true,
    roleNote: "Scheduling SaaS",
  },
  {
    slug: "wild-oasis",
    name: "The Wild Oasis",
    description:
      "Manage hotel cabins, bookings, guests, and check-ins with a Supabase-powered dashboard.",
    stack: [
      "React",
      "TypeScript",
      "Supabase",
      "React Query",
      "Styled Components",
    ],
    repo: `${gh}/wild-oasis`,
    category: "full-stack",
    categoryLabel: "Full-Stack",
    piece: "rook",
    featured: false,
  },
  {
    slug: "sociopedia",
    name: "Sociopedia",
    description:
      "Connect with friends, explore profiles, and share posts with likes and comments.",
    stack: ["React", "MUI", "Redux Toolkit", "Node.js", "Express", "MongoDB"],
    repo: `${gh}/Sociopedia`,
    category: "social",
    categoryLabel: "Social & Chat",
    piece: "knight",
    featured: false,
  },
  {
    slug: "ecommerce-platform",
    name: "E-commerce Platform",
    description:
      "Product catalog, cart, and order management with user and admin roles.",
    stack: ["React", "TypeScript", "Express.js", "MongoDB"],
    repo: `${gh}/Ecommerce`,
    category: "full-stack",
    categoryLabel: "Full-Stack",
    piece: "bishop",
    featured: false,
  },
  {
    slug: "banking-platform",
    name: "Banking Platform",
    description:
      "Account linking, transaction history, and secure payment transfers.",
    stack: ["Next.js", "Appwrite", "Plaid", "Dwolla"],
    repo: `${gh}/BankingPlatform`,
    category: "full-stack",
    categoryLabel: "Full-Stack",
    piece: "bishop",
    featured: false,
  },
  {
    slug: "real-time-chat",
    name: "Real-Time Chat",
    description:
      "Instant messaging between users powered by WebSockets and live presence.",
    stack: ["React", "Express.js", "Socket.io", "MongoDB"],
    repo: `${gh}/MernChatApp`,
    category: "social",
    categoryLabel: "Social & Chat",
    piece: "knight",
    featured: false,
  },
  {
    slug: "memories",
    name: "Memories",
    description:
      "Share memorable moments with posts, photos, tags, likes, and comments.",
    stack: ["React", "MUI", "Node.js", "Express", "MongoDB"],
    repo: `${gh}/Memories`,
    category: "apps",
    categoryLabel: "Web Apps",
    piece: "pawn",
    featured: false,
  },
  {
    slug: "pokedex",
    name: "Pokedex",
    description:
      "Search, compare stats, and save favorite Pokémon in a personal list.",
    stack: ["React", "TypeScript", "Redux", "Firebase"],
    repo: `${gh}/Pokedex`,
    category: "apps",
    categoryLabel: "Web Apps",
    piece: "pawn",
    featured: false,
  },
];

export const education = [
  {
    school: "Information Technology Institute (ITI)",
    title: "9-month diploma in Web and User Interface",
    period: "10/2025 – 08/2026",
    status: "In progress",
    piece: "queen" as PieceName,
  },
  {
    school: "Cairo University",
    title: "BSc in Computer Science · GPA 3.81",
    period: "2021 – 2025",
    status: "Graduated",
    piece: "rook" as PieceName,
  },
  {
    school: "ITI",
    title: "Summer training in React",
    period: "06/2024 – 07/2024",
    status: "Completed",
    piece: "pawn" as PieceName,
  },
] as const;

export const content = {
  metadata: {
    title: "Mohamed Wael — Full-Stack Developer",
    description:
      "Mohamed Wael is a Cairo-based full-stack developer building scalable web products, APIs, and AI-powered systems.",
  },
  navigation: {
    logo: "MW",
    logoLabel: "Mohamed Wael, home",
    homeHref: "#home",
    mainLabel: "Main navigation",
    menuLabel: "Open navigation menu",
    closeMenuLabel: "Close navigation menu",
    items: [
      { label: "Projects", href: "#projects", piece: "rook" as PieceName },
      { label: "About", href: "#about", piece: "pawn" as PieceName },
      { label: "Skills", href: "#skills", piece: "bishop" as PieceName },
      { label: "Contact", href: "#contact", piece: "queen" as PieceName },
    ],
  },
  hero: {
    eyebrow: "CAIRO, EGYPT · OPEN TO OPPORTUNITIES",
    title: "I think several moves ahead.",
    titleLines: ["I think several moves", "ahead."],
    role: "Full-stack developer · MERN, Next.js & AI",
    projectsLabel: "Explore projects",
    projectsHref: "#projects",
    cvLabel: "Download CV",
    cvHref: "/cv.pdf",
    boardLabel: "Interactive chessboard with a knight piece",
    interactiveBoardLabel: "Interactive chessboard",
    knightControlLabel: "Show possible knight moves",
    moveSquareLabel: "Move knight to",
    knightHint: "Tap the knight to move it",
    squareFiles: ["a", "b", "c", "d", "e", "f", "g", "h"],
    squareRanks: ["8", "7", "6", "5", "4", "3", "2", "1"],
  },
  projects: {
    sectionLabel: "Projects",
    eyebrow: "SELECTED WORK · 10 BUILDS",
    heading: "Projects",
    subtitle:
      "From opening ideas to shipped full-stack products — click any project to inspect its screens.",
    featuredHeading: "Featured Highlights",
    moreHeading: "More Builds",
    filtersLabel: "Filter projects by category",
    filters: [
      { id: "all", label: "All" },
      { id: "ai-saas", label: "AI & SaaS" },
      { id: "full-stack", label: "Full-Stack" },
      { id: "social", label: "Social & Chat" },
      { id: "apps", label: "Web Apps" },
    ] as const,
    githubLabel: "View code",
    viewScreensLabel: "Screens",
    openGalleryLabel: "Inspect screenshots for",
    lightbox: {
      closeLabel: "Close gallery",
      prevLabel: "Previous screenshot",
      nextLabel: "Next screenshot",
      counterLabel: "Screen",
      stackHeading: "Tech stack",
      repoLabel: "View on GitHub",
      keyboardHint: "Use ← → keys to browse, Esc to close",
    },
  },
  about: {
    sectionLabel: "About and education",
    eyebrow: "BACKGROUND · THE OPENING",
    heading: "About & Education",
    subtitle:
      "Built for the long game — a compact look at my background, training, and track record.",
    text: about.text,
    srSummary:
      "Mohamed Wael is a software developer from Cairo with a Computer Science degree from Cairo University and a 9-month ITI diploma in web and UI development.",
    card: {
      initials: profile.name
        .split(" ")
        .map((w) => w[0])
        .join(""),
      name: profile.name,
      location: profile.location,
      languages: profile.languages,
      boardLabel: "A decorative mini chessboard",
    },
    facts: about.facts,
    educationHeading: "Education & Training",
  },
  skills: {
    sectionLabel: "Skills and tools",
    eyebrow: "TECH STACK · THE ARSENAL",
    heading: "Skills & Tools",
    subtitle:
      "The pieces I reach for across the stack — frontend, backend, databases, and AI.",
    groupMeta: {
      Languages: { icon: "pawn", span: "narrow", enter: "left" },
      Frontend: { icon: "rook", span: "wide", enter: "diag-left" },
      Backend: { icon: "knight", span: "wide", enter: "diag-right" },
      Databases: { icon: "bishop", span: "narrow", enter: "up" },
      AI: { icon: "queen", span: "narrow", enter: "right" },
      "DevOps and tools": { icon: "king", span: "wide", enter: "diag-left" },
      Engineering: { icon: "board", span: "wide", enter: "diag-right" },
    },
  },
  contact: {
    sectionLabel: "Contact",
    eyebrow: "GET IN TOUCH · THE ENDGAME",
    heading: "Your",
    headingAccent: "move.",
    intro:
      "Have a role, product, or backend challenge in mind? Send a message or reach out directly.",
    emailLabel: "Email",
    copyHint: "Click to copy",
    copiedLabel: "Copied",
    socialLabel: "Social links",
    githubLabel: "GitHub",
    linkedinLabel: "LinkedIn",
    form: {
      nameLabel: "Name",
      namePlaceholder: "Your name",
      emailLabel: "Email",
      emailPlaceholder: "you@example.com",
      messageLabel: "Message",
      messagePlaceholder: "Tell me about the project or role...",
      submitLabel: "Send message",
      sendingLabel: "Sending...",
      successTitle: "Message received.",
      successBody: "Thanks for reaching out — I'll get back to you soon.",
      sendAnotherLabel: "Send another message",
      errorSummaryTitle: "Please fix the following:",
      missingKeyError:
        "Contact form key is not configured yet. Set NEXT_PUBLIC_WEB3FORMS_KEY or email me directly.",
      networkError:
        "Something went wrong while sending your message. Please try again or email me directly.",
      validation: {
        nameRequired: "Enter your name (at least 2 characters).",
        emailInvalid: "Enter a valid email address.",
        messageRequired: "Enter a message (at least 10 characters).",
      },
    },
    footer: {
      backToTop: "Back to top",
      iconCreditPrefix: "Chess piece icons by",
      iconCreditLabel: "Font Awesome",
      iconCreditUrl: "https://fontawesome.com/license/free",
      iconCreditSuffix: "(CC BY 4.0).",
    },
  },
  sections: {
    home: "Home",
    projects: "Projects",
    about: "About",
    skills: "Skills",
    contact: "Contact",
  },
  cursor: {
    view: "View",
    knight: "Knight",
  },
  progress: {
    label: "Page progress",
    pawn: "Pawn",
    queen: "Queen",
  },
  accessibility: {
    skipToContent: "Skip to content",
  },
} as const;
