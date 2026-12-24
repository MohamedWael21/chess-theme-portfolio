const gh = "https://github.com/MohamedWael21";

export const profile = {
  name: "Mohamed Wael",
  title: "MERN full-stack developer",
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
    { value: "9", label: "Projects" },
    { value: "9", label: "Months of ITI training" },
  ],
} as const;

export const skills = {
  Languages: ["JavaScript", "TypeScript", "Python", "SQL"],
  Frontend: ["React", "Next.js", "Redux", "HTML", "CSS", "Tailwind CSS", "Sass", "MUI", "shadcn/ui"],
  Backend: ["Node.js", "Express.js", "NestJS", "Django", "Django REST Framework", "REST APIs", "JWT", "OAuth", "Swagger"],
  Databases: ["MongoDB", "PostgreSQL", "Redis", "Firebase", "Supabase"],
  AI: ["LangGraph", "RAG", "Vector search"],
  "DevOps and tools": ["Docker", "Linux", "Git", "GitHub Actions", "CI/CD", "Google Cloud", "Figma"],
  Engineering: ["OOP", "Data structures and algorithms", "SOLID", "Design patterns", "Testing with Jest", "Agile/Scrum"],
} as const;

export const featuredProjects = [
  {
    name: "Naqla AI",
    description: "AI recruitment SaaS. I built its AI layer: RAG matching between candidates and jobs, an HR assistant agent and background workflows.",
    stack: ["Node.js", "LangGraph", "BullMQ", "Redis", "MongoDB"],
    repo: "https://github.com/RecruitAIApp",
  },
  {
    name: "Threads Clone",
    description: "Social platform with posts, replies, search and organizations.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Clerk", "Zod", "MongoDB"],
    repo: `${gh}/threads_clone`,
  },
  {
    name: "Meeting Scheduler",
    description: "Book and manage business meetings with secure sign-in.",
    stack: ["Next.js", "shadcn/ui", "Tailwind CSS", "Kinde", "Firebase"],
    repo: `${gh}/MeetingScheduler`,
  },
] as const;

export const moreProjects = [
  { name: "E-commerce Platform", description: "Product and order management with user and admin roles.", stack: ["React", "TypeScript", "Express.js", "MongoDB"], repo: `${gh}/Ecommerce` },
  { name: "Banking Platform", description: "Account linking, transaction data and payment transfers.", stack: ["Next.js", "Appwrite", "Plaid", "Dwolla"], repo: `${gh}/BankingPlatform` },
  { name: "Real-Time Chat", description: "Instant messaging between users.", stack: ["React", "Express.js", "Socket.io", "MongoDB"], repo: `${gh}/MernChatApp` },
  { name: "Pokedex", description: "Search, compare and save favorite Pokémon.", stack: ["React", "TypeScript", "Redux", "Firebase"], repo: `${gh}/Pokedex` },
  { name: "Exercise App", description: "Browse exercises fetched from a RapidAPI service.", stack: ["React", "MUI"], repo: `${gh}/webProjects/tree/main/jsProjects/exercise-app` },
  { name: "TravLog", description: "A Figma design turned into a responsive React app.", stack: ["React", "Tailwind CSS"], repo: `${gh}/travlog` },
] as const;

export const education = [
  { school: "Information Technology Institute (ITI)", title: "9-month diploma in Web and User Interface", period: "10/2025 – 08/2026" },
  { school: "Cairo University", title: "BSc in Computer Science, GPA 3.81", period: "2021 – 2025" },
  { school: "ITI", title: "Summer training in React", period: "06/2024 – 07/2024" },
] as const;

export const content = {
  metadata: {
    title: "Mohamed Wael — MERN Full-Stack Developer",
    description:
      "Mohamed Wael is a Cairo-based MERN full-stack developer who thinks several moves ahead.",
  },
  navigation: {
    logo: "MW",
    logoLabel: "Mohamed Wael, home",
    homeHref: "#home",
    mainLabel: "Main navigation",
    menuLabel: "Open navigation menu",
    closeMenuLabel: "Close navigation menu",
    items: [
      { label: "About", href: "#about", piece: "pawn" },
      { label: "Projects", href: "#projects", piece: "rook" },
      { label: "Skills", href: "#skills", piece: "bishop" },
      { label: "Education", href: "#education", piece: "knight" },
      { label: "Contact", href: "#contact", piece: "queen" },
    ],
  },
  hero: {
    eyebrow: "CAIRO, EGYPT  ·  AVAILABLE FOR THE NEXT MOVE",
    title: "I think several moves ahead.",
    titleLines: ["I think several moves", "ahead."],
    role: "MERN full-stack developer",
    projectsLabel: "View projects",
    projectsHref: "#projects",
    cvLabel: "Download CV",
    cvHref: "/cv.pdf",
    boardLabel: "A chessboard with a knight",
    interactiveBoardLabel: "Interactive chessboard",
    knightLabel: "Knight",
    knightControlLabel: "Show possible knight moves",
    moveSquareLabel: "Move knight to",
    squareFiles: ["a", "b", "c", "d", "e", "f", "g", "h"],
    squareRanks: ["8", "7", "6", "5", "4", "3", "2", "1"],
  },
  about: {
    sectionLabel: "About",
    eyebrow: "THE OPENING",
    heading: "Built for the long game.",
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
    pieces: {
      ariaHidden: true,
    },
  },
  featuredProjects: {
    sectionLabel: "Featured projects",
    eyebrow: "THE MIDDLEGAME",
    heading: "Featured projects.",
    subtitle: "Three decisive builds, pinned move by move.",
    githubLabel: "View on GitHub",
    fallbackLabel: "Chessboard placeholder for",
    moveNavLabel: "Featured project moves",
    moves: [
      { notation: "1. e4", slug: "naqla-ai", piece: "pawn", fallbackPiece: "queen" },
      { notation: "2. Nf3", slug: "threads-clone", piece: "knight", fallbackPiece: "rook" },
      { notation: "3. Bb5", slug: "meeting-scheduler", piece: "bishop", fallbackPiece: "bishop" },
    ],
    notationDrift: [
      "1. e4 e5",
      "2. Nf3 Nc6",
      "3. Bb5 a6",
      "4. Ba4 Nf6",
      "5. O-O Be7",
      "6. Re1 b5",
      "7. Bb3 d6",
      "8. c3 O-O",
      "9. h3 Nb8",
      "10. d4 Nbd7",
      "11. Nbd2 Bb7",
      "12. Bc2 Re8",
      "13. Nf1 Bf8",
      "14. Ng3 g6",
    ],
  },
  moreProjects: {
    sectionLabel: "More projects",
    eyebrow: "THE ARCHIVE",
    heading: "More games played.",
    flipHint: "Flip for stack",
    backHint: "Show front",
    stackLabel: "Tech stack",
    githubLabel: "GitHub",
    pieces: ["rook", "queen", "knight", "bishop", "pawn", "rook"],
  },
  skills: {
    sectionLabel: "Skills",
    eyebrow: "THE ARSENAL",
    heading: "Pieces on the board.",
    subtitle: "Tools and fundamentals I reach for across the stack.",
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
  education: {
    sectionLabel: "Education",
    eyebrow: "THE SCORE SHEET",
    heading: "Every move recorded.",
    sheetMeta: {
      event: "Academic & Training Record",
      site: profile.location,
      player: profile.name,
      result: "In progress → Q",
    },
    promotionLabel: "Promoted",
    moves: ["1.", "2.", "3."],
  },
  contact: {
    sectionLabel: "Contact",
    eyebrow: "THE ENDGAME",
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
      successTitle: "Move received.",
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
    about: "About",
    projects: "Projects",
    more: "More",
    skills: "Skills",
    education: "Education",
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
