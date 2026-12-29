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
  readonly summary: string;
  readonly highlights: readonly string[];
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
  email: "mohamedwael.dev.eg@gmail.com",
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
      "AI recruitment platform for companies screening high volumes of applicants. I built its AI layer: uploaded CVs are parsed and scored 0-100 against the job description by background workers, candidate and job embeddings in Pinecone feed recommendations that an LLM re-ranks with a reason per match, and a LangGraph HR assistant answers recruiter questions about a job's applicants through tools over applications, CVs, and candidate profiles. Recruiters get a ranked pipeline with matched and missing skills per candidate instead of reading every CV.",
    summary:
      "AI recruitment platform for companies screening high volumes of applicants.",
    highlights: [
      "Built the AI layer: background workers parse and score CVs (0–100) against job descriptions.",
      "Pinecone embeddings feed candidate and job recommendations re-ranked by an LLM with match reasons.",
      "LangGraph HR assistant answers recruiter questions via tools over applications, CVs, and profiles.",
      "Delivers a ranked pipeline with matched and missing skills per candidate.",
    ],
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
      "Threads-style social app built with the Next.js App Router, MongoDB, and Clerk. Users post threads, reply in nested comments, create communities and post into their feeds, and search for people and communities; an activity feed collects replies and new followers, and images upload to UploadThing from the composer.",
    summary:
      "Threads-style social app built with Next.js App Router, MongoDB, and Clerk.",
    highlights: [
      "Post threads, reply in nested comments, and create or post inside communities.",
      "Search people and communities, with an activity feed for replies and new followers.",
      "Image uploads handled through UploadThing right from the composer.",
    ],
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
      "Booking tool for businesses that take meetings. Owners create a business profile, define meeting types with a duration, and mark which weekdays they accept bookings; each meeting type has a public page that generates time slots for the chosen day, disables slots already booked, and stores the booking in Firestore with a confirmation email sent through Plunk. The dashboard lists upcoming meetings, meeting types, and weekly availability, with sign-in handled by Kinde.",
    summary:
      "Booking tool for businesses managing meeting types and weekly availability.",
    highlights: [
      "Define business profiles, meeting durations, and available weekdays.",
      "Public booking pages generate live slots, block booked times, and save to Firestore.",
      "Plunk confirmation emails and a Kinde-authenticated dashboard for upcoming meetings.",
    ],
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
      "Internal dashboard for a hotel, covering cabins, bookings, guests, and check-in/check-out. Staff add and edit cabins with photos, filter and sort bookings, check guests in after confirming payment and optionally adding breakfast, check them out, and change hotel settings like breakfast price, minimum and maximum stay, and guests per booking. Supabase provides auth, Postgres, and image storage, and React Query handles fetching, caching, and mutations.",
    summary:
      "Internal hotel dashboard for cabins, bookings, guests, and check-ins.",
    highlights: [
      "Add and edit cabins with photos, filter bookings, and adjust stay/breakfast settings.",
      "Handle guest check-in (payment confirmation & breakfast add-on) and check-out flows.",
      "Supabase powers auth, Postgres, and storage; React Query handles caching and mutations.",
    ],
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
      "Social app where users post updates and follow each other. Accounts register and sign in with JWT, add and remove friends, edit their profile and picture, publish posts with images, and like and comment on posts; the home feed lists posts and the profile page shows a user's posts and friends.",
    summary:
      "Social app where users share updates, connect, and follow friends.",
    highlights: [
      "JWT registration and sign-in with editable profiles and profile pictures.",
      "Add or remove friends, publish image posts, and like or comment on updates.",
      "Home feed for browsing posts alongside profile pages showing posts and friends.",
    ],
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
      "Online store with a storefront and an admin panel, built as a typed MERN app. Shoppers search and filter products, leave reviews, keep a cart, and pay through Stripe; admins create and edit products, process orders, change user roles, and see sales stats. Auth uses JWT in cookies, product images go to Cloudinary, and password reset goes out by email.",
    summary:
      "Typed MERN online store with a customer storefront and admin panel.",
    highlights: [
      "Search and filter products, leave reviews, keep a cart, and pay with Stripe.",
      "Admin tools for product management, order processing, user roles, and sales stats.",
      "JWT cookie auth, Cloudinary image uploads, and email password resets.",
    ],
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
      "Banking dashboard built on Plaid and Dwolla. Users link a bank through Plaid Link, which creates a Dwolla customer and funding source, then see balances, spending by category, and transaction history per account and can send a transfer. Appwrite handles auth and data storage.",
    summary: "Banking dashboard connecting accounts through Plaid and Dwolla.",
    highlights: [
      "Plaid Link creates a Dwolla customer and funding source for linked accounts.",
      "Inspect balances, spending by category, and transaction history per bank.",
      "Send transfers with Appwrite handling authentication and data storage.",
    ],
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
      "One-to-one chat app built on Socket.io. The server maps user IDs to sockets, so messages arrive in the open conversation and the sidebar lists who is online; conversations and messages live in MongoDB, auth is JWT in cookies, and the client holds conversation and message state in Zustand.",
    summary: "One-to-one real-time messaging app powered by Socket.io.",
    highlights: [
      "Maps user IDs to sockets for instant delivery and live online presence.",
      "Conversations and messages stored in MongoDB with JWT cookie auth.",
      "Client-side conversation and message state managed with Zustand.",
    ],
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
      "Social feed for sharing moments with photos and tags. Users sign in with Google or an email and password, publish posts with an image, edit and delete their own posts, like and comment on others, and search posts by title or tags, with the feed paginated. React with MUI and Redux Toolkit on the client, Express and MongoDB on the server.",
    summary: "Social feed for sharing moments with photos, tags, and search.",
    highlights: [
      "Google or email/password sign-in to publish, edit, and delete photo posts.",
      "Likes, comments, paginated browsing, and search by title or tags.",
      "React, MUI, and Redux Toolkit frontend backed by Express and MongoDB.",
    ],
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
      "Pokédex built on PokéAPI. Users search by name, open a Pokémon for base stats, type strengths, weaknesses, resistances, and vulnerabilities, evolution line, abilities, moves, and encounter locations, queue several to compare type matchups, and save a personal collection behind Google sign-in. State runs on Redux Toolkit and saved Pokémon live in Firestore.",
    summary:
      "Pokédex powered by PokéAPI with matchup comparison and saved lists.",
    highlights: [
      "Inspect base stats, type matchups, evolutions, abilities, moves, and locations.",
      "Queue multiple Pokémon to compare strengths and weaknesses side by side.",
      "Redux Toolkit state with Firestore collections behind Google sign-in.",
    ],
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
    status: "Graduated",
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
    logoSrc: "/me-avatar.webp",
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
    cvHref: "/Mohamed Wael-Full Stack Developer-CV.pdf",
    socialsLabel: "Social and email links",
    githubLabel: "GitHub",
    linkedinLabel: "LinkedIn",
    emailLabel: "Email",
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
      caseStudyTab: "Case study",
      overviewTab: "Highlights",
      overviewHeading: "Overview",
      highlightsHeading: "Key highlights",
      stackHeading: "Tech stack",
      fullPageLabel: "Full case study",
      repoLabel: "View on GitHub",
      keyboardHint: "+/- zoom · H hand · F fullscreen · ← → browse · Esc close",
      zoomInLabel: "Zoom in",
      zoomOutLabel: "Zoom out",
      resetZoomLabel: "Reset view to fit screen",
      handToolLabel: "Move hand tool",
      fullscreenLabel: "Enter fullscreen",
      exitFullscreenLabel: "Exit fullscreen",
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
      avatarSrc: "/me-avatar.webp",
      avatarAlt: "Portrait of Mohamed Wael",
      name: profile.name,
      location: profile.location,
      languages: profile.languages,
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
  notFound: {
    metadata: {
      title: "404 — Off the Board | Mohamed Wael",
      description:
        "This square isn't on the board. Return to Mohamed Wael's portfolio.",
    },
    eyebrow: "ILLEGAL MOVE · 404",
    code: "404",
    heading: "That square isn't on the board.",
    description:
      "Your move landed past the h-file. No piece can hold this square — pick a legal move below to get back in the game.",
    primaryCta: { label: "Return home", href: "/" },
    secondaryCta: { label: "Explore projects", href: "/#projects" },
    quickJumpLabel: "Legal moves",
    quickJumps: [
      { notation: "01", label: "Home", href: "/", piece: "king" as PieceName },
      {
        notation: "02",
        label: "Projects",
        href: "/#projects",
        piece: "rook" as PieceName,
      },
      {
        notation: "03",
        label: "About",
        href: "/#about",
        piece: "pawn" as PieceName,
      },
      {
        notation: "04",
        label: "Skills",
        href: "/#skills",
        piece: "bishop" as PieceName,
      },
      {
        notation: "05",
        label: "Contact",
        href: "/#contact",
        piece: "queen" as PieceName,
      },
    ],
    board: {
      ariaLabel:
        "Illustrative partial chessboard showing a knight jumping off the edge from square g3 to nonexistent square i4",
      rescueLabel: "Bring the stranded knight back home",
      notation: "Ni4??",
      caption: "Square out of bounds · g3 → i4",
      files: ["e", "f", "g", "h"],
      ranks: ["4", "3", "2", "1"],
    },
  },
} as const;
