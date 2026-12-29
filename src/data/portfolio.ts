/**
 * Centralized portfolio configuration and verbatim content for Marian Mindoro (`</> mrn the trench`).
 *
 * AUTHOR QUICK-EDIT GUIDE (never rendered in UI):
 * 1. Email:       Set `PROFILE.email` to your real email address (e.g. "you@example.com").
 * 2. LinkedIn:    Set `PROFILE.linkedinUrl` to your full LinkedIn URL.
 * 3. Portrait:    Drop your portrait at `public/images/portrait.jpg` and set `PROFILE.portraitImage = "/images/portrait.jpg"`.
 * 4. Résumé PDF:  Drop your PDF at `public/resume/Marian-Mindoro-Resume.pdf` and set `PROFILE.resumeUrl = "/resume/Marian-Mindoro-Resume.pdf"`.
 * 5. Projects:    Add `liveUrl` (+ `embedLivePreview: true`), `demoVideo` (in `public/images/projects/`), `repoUrl`, `docUrl`, or `previewImage` to any entry in `PROJECTS`.
 * 6. Credentials: Replace or append entries in `CREDENTIALS` and optionally add `certificateImage` or `certificatePdf` in `public/images/certs/`.
 * 7. OJT / Work:  Update the Industry Experience entry in `EXPERIENCE_GROUPS` when your OJT begins.
 */

export interface ProfileConfig {
  brand: string;
  fullName: string;
  initials: string;
  location: string;
  country: string;
  githubUrl: string;
  linkedinUrl: string | null;
  email: string | null;
  portraitImage: string | null;
  idBackImage: string | null;
  resumeUrl: string | null;
}

export interface NavLinkItem {
  label: string;
  href: string;
  sectionId: string;
}

export interface SkillMarqueeItem {
  name: string;
  caption: string;
}

export interface SkillMarqueeRow {
  id: string;
  category: string;
  direction: "left" | "right";
  durationSeconds: number;
  items: readonly SkillMarqueeItem[];
}

export type ProjectSuit = "spades" | "hearts" | "diamonds" | "clubs";
export type CourtRank = "ACE" | "JACK" | "QUEEN" | "KING";
export type ProjectBlueprintKind =
  | "telemetry"
  | "ocr"
  | "monitoring"
  | "iot"
  | "nlp"
  | "rubric"
  | "voice";

export type SuitAccentTone = "cyan" | "violet" | "red" | "yellow";

export interface ProjectSuitDeck {
  suit: ProjectSuit;
  symbol: "♠" | "♥" | "♦" | "♣";
  suitName: "Spades" | "Hearts" | "Diamonds" | "Clubs";
  title: string;
  tagline: string;
  description: string;
  accentTone: SuitAccentTone;
  emptyStateTitle: string;
  emptyStateBody: string;
  emptyActionLabel: string;
  emptyActionHref: string;
  emptyActionExternal?: boolean;
}

export interface ProjectPreviewSlide {
  src: string;
  label: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  suit: ProjectSuit;
  courtRank?: CourtRank;
  title: string;
  subtitle: string;
  shortDescription: string;
  statusBadge?: string;
  description: string;
  problemStatement: string;
  roleSummary: string;
  technologiesLabel: "Technologies" | "Technologies & Concepts";
  technologies: readonly string[];
  contributionsLabel: "Key Contributions" | "Project Focus";
  contributions: readonly string[];
  keyFeatures: readonly string[];
  lessonsLearned: readonly string[];
  primaryActionLabel: string;
  secondaryActionLabel?: string;
  /** Set a real https:// deployment URL to automatically activate the Live View button & preview frame. */
  liveUrl: string | null;
  /** Set true when the deployed URL allows iframe embedding; falls back cleanly to opening in a new tab. */
  embedLivePreview?: boolean;
  /** Optional local .mp4/.webm demo recording path (e.g. "/images/projects/smart-parking.mp4") for hardware/offline builds. */
  demoVideo?: string | null;
  repoUrl: string | null;
  docUrl: string | null;
  previewImage: string | null;
  /** Optional multi-feature real app screenshots rendered in a full-view gallery switcher. */
  previewGallery?: readonly ProjectPreviewSlide[];
  /** "contain" shows the full image (e.g. tall hardware renders) on a clean plate instead of cropping. */
  previewFit?: "cover" | "contain";
  blueprintKind: ProjectBlueprintKind;
  accentTone: "violet" | "cyan";
}

export type CredentialTrackId =
  | "software-cpe"
  | "outside-cpe"
  | "seminars"
  | "achievements";

export interface CredentialTrack {
  id: CredentialTrackId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface CredentialItem {
  id: string;
  track: CredentialTrackId;
  category: "Scholarships and Recognitions" | "Certifications and Training";
  accent: "gold" | "crimson";
  title: string;
  issuer: string;
  subtitle: string;
  /** Optional cleanly formatted completion/issue date (e.g. "Oct 9, 2026") rendered in its own aligned slot. */
  issuedDate?: string | null;
  credentialId: string | null;
  verifyUrl: string | null;
  /** Drop certificate image (.png/.jpg/.webp) into `public/images/certs/` and set "/images/certs/..." */
  certificateImage: string | null;
  /** Optional certificate PDF path (e.g. "/images/certs/cert.pdf") for full-page PDF preview in the lightbox. */
  certificatePdf?: string | null;
  verified: boolean;
}

export interface ExperienceStorySlide {
  id: string;
  /** Drop your real photo into `public/images/experience/` and set "/images/experience/..." */
  image: string | null;
  /** Optional CSS object-position (e.g. "92% 24%") to control square-crop focal framing. */
  imagePosition?: string;
  /** Optional subtle zoom factor (>1) anchored at imagePosition to spotlight a specific subject. */
  imageScale?: number;
  caption: string;
  momentLabel: string;
  locationLabel?: string;
}

export interface ExperienceEntry {
  id: string;
  title: string;
  description: string;
  tag?: string;
  highlights?: readonly string[];
  stories?: readonly ExperienceStorySlide[];
}

export interface ExperienceGroup {
  id: string;
  categoryLabel: string;
  timeframeLabel: string;
  entries: readonly ExperienceEntry[];
}

export const PROFILE: ProfileConfig = {
  brand: "mrn the trench",
  fullName: "Marian Mindoro",
  initials: "MM",
  location: "Batangas City, Philippines",
  country: "Philippines",
  githubUrl: "https://github.com/mrnatrenchi",
  linkedinUrl: "https://www.linkedin.com/in/marian-mindoro-365aa344b",
  email: null,
  portraitImage: "/images/portrait.jpg",
  idBackImage: "/images/id-back-clover.jpg",
  resumeUrl: "/resume/Marian-Mindoro-Resume.pdf",
};

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "ABOUT", href: "#about", sectionId: "about" },
  { label: "PROJECTS", href: "#projects", sectionId: "projects" },
  { label: "CREDENTIALS", href: "#credentials", sectionId: "credentials" },
  { label: "EXPERIENCE", href: "#experience", sectionId: "experience" },
  { label: "CONTACT", href: "#contact", sectionId: "contact" },
];

export const HERO_CONTENT = {
  eyebrow: "THE TRENCH",
  headline: "Marian Mindoro",
  role: "Computer Engineering Student | Aspiring Software & Embedded Systems Developer",
  subheadline:
    "Building at the intersection of software, hardware, and intelligent technology.",
  paragraphs: [
    "I am a fourth-year Bachelor of Science in Computer Engineering student at Batangas State University – The National Engineering University, with an interest in software development, embedded systems, and intelligent computing.",
    "Through academic projects and hands-on experimentation, I have explored application development, computer vision, Internet of Things, data processing, and hardware-based solutions.",
    "I enjoy understanding how systems work, connecting different technologies, and turning ideas into functional solutions.",
  ] as readonly string[],
} as const;

export const ABOUT_CONTENT = {
  label: "ABOUT ME",
  headline:
    "Curious about how things work. Driven to build how things can work better.",
  paragraphs: [
    "I am a Computer Engineering student interested in the relationship between hardware and software and how they work together to create useful technology.",
    "My academic journey has allowed me to explore different areas of computing, from developing web-based applications and working with computer vision to experimenting with microcontrollers and IoT systems.",
    "I believe engineering goes beyond writing code or assembling components. It involves understanding problems, exploring possibilities, testing ideas, and continuously improving solutions.",
    "I am currently strengthening my technical foundation and looking forward to gaining industry experience where I can learn from experienced professionals, contribute to meaningful projects, and grow as an engineer.",
  ] as readonly string[],
  interests: [
    "Software and Application Development",
    "Embedded Systems and Microcontrollers",
    "Internet of Things (IoT)",
    "Artificial Intelligence and Computer Vision",
    "Hardware–Software Integration",
  ] as readonly string[],
} as const;

export const EDUCATION_CONTENT = {
  degree: "Bachelor of Science in Computer Engineering",
  school: "Batangas State University – The National Engineering University",
  campus: "Alangilan Campus, Batangas City, Philippines",
  status: "Currently pursuing my fourth year of undergraduate studies.",
  /** Official university seal in `public/images/orgs/bsu-seal.jpg` */
  schoolLogoImage: "/images/orgs/bsu-seal.jpg" as string | null,
  organizations: [
    {
      id: "icpep",
      shortName: "ICpEP.SE",
      fullName:
        "Institute of Computer Engineers of the Philippines, Student Edition",
      roleLabel: "Student Edition",
      logoImage: "/images/orgs/icpep-logo.jpg" as string | null,
    },
    {
      id: "cursor",
      shortName: "CURSOR",
      fullName: "Computer Engineering organization at BatStateU-TNEU",
      roleLabel: "BSU CpE Org",
      logoImage: "/images/orgs/cursor-logo.jpg" as string | null,
    },
  ] as const,
  academicFocus: [
    "Computer Systems and Architecture",
    "Software and Application Development",
    "Digital Logic and Electronics",
    "Embedded Systems",
    "Data Structures and Algorithms",
    "Computer Networks",
    "Research and Engineering Design",
  ] as readonly string[],
} as const;

export const SKILLS_HEADER = {
  label: "TECHNICAL SKILLS",
  headline: "Technologies I've explored and worked with",
  subtitle:
    "My technical experience comes from academic projects, practical exercises, and independent learning.",
} as const;

export const SKILL_MARQUEE_ROWS: readonly SkillMarqueeRow[] = [
  {
    id: "languages-web",
    category: "Languages & Web",
    direction: "left",
    durationSeconds: 34,
    items: [
      { name: "Python", caption: "Backend & AI" },
      { name: "C / C++", caption: "Systems & MCU" },
      { name: "JavaScript", caption: "Web Scripting" },
      { name: "HTML", caption: "Semantic Web" },
      { name: "CSS", caption: "UI Styling" },
      { name: "Flask", caption: "Web Framework" },
    ],
  },
  {
    id: "data-databases",
    category: "Data & Databases",
    direction: "right",
    durationSeconds: 40,
    items: [
      { name: "PostgreSQL", caption: "Relational DB" },
      { name: "SQL", caption: "Data Querying" },
      { name: "Apache Spark", caption: "Big Data Engine" },
      { name: "Hadoop (HDFS)", caption: "Distributed FS" },
      { name: "JSON", caption: "Data Format" },
      { name: "Data Structures", caption: "Core Algorithms" },
    ],
  },
  {
    id: "hardware-cv-ai-tools",
    category: "Hardware, CV, AI & Tools",
    direction: "left",
    durationSeconds: 44,
    items: [
      { name: "ESP8266", caption: "Wi-Fi SoC" },
      { name: "Microcontrollers", caption: "Embedded HW" },
      { name: "Sensors", caption: "Telemetry" },
      { name: "IoT Integration", caption: "Connected HW" },
      { name: "OpenCV", caption: "Computer Vision" },
      { name: "EasyOCR", caption: "Text Recognition" },
      { name: "Roboflow", caption: "CV Datasets" },
      { name: "Blynk", caption: "IoT Platform" },
      { name: "Visual Studio Code", caption: "Code Editor" },
      { name: "Git", caption: "Version Control" },
      { name: "GitHub", caption: "Code Hosting" },
    ],
  },
];

export const SKILLS_FOOTNOTE =
  "My experience varies across technologies. I continue to develop my proficiency through practical implementation and independent study.";

export const PROJECTS_HEADER = {
  label: "SELECTED WORK",
  headline: "The Wonderland Card Deck",
  subtitle:
    "Projects organized across four playing-card suits. Select a deck to browse builds in a carousel, inspect engineering notes, and explore source code.",
} as const;

export const PROJECT_SUIT_DECKS: readonly ProjectSuitDeck[] = [
  {
    suit: "spades",
    symbol: "♠",
    suitName: "Spades",
    title: "Group Projects",
    tagline: "Academic & Capstone Systems",
    description:
      "Collaborative engineering projects, multidisciplinary academic systems, and undergraduate thesis research.",
    accentTone: "cyan",
    emptyStateTitle: "Collaborative Deck",
    emptyStateBody:
      "Academic collaborations and multidisciplinary builds appear here.",
    emptyActionLabel: "Get in Touch",
    emptyActionHref: "#contact",
  },
  {
    suit: "hearts",
    symbol: "♥",
    suitName: "Hearts",
    title: "Personal Projects",
    tagline: "Solo Builds & Explorations",
    description:
      "Independent builds, self-initiated software experiments, and personal engineering explorations.",
    accentTone: "red",
    emptyStateTitle: "Solo Deck Reserved",
    emptyStateBody:
      "Independent personal builds are currently being curated and documented. Browse my active repositories on GitHub in the meantime.",
    emptyActionLabel: "Visit GitHub Profile",
    emptyActionHref: "https://github.com/mrnatrenchi",
    emptyActionExternal: true,
  },
  {
    suit: "diamonds",
    symbol: "♦",
    suitName: "Diamonds",
    title: "Vocational Projects",
    tagline: "Industry & Applied Output",
    description:
      "Industry-oriented work, OJT deliverables, and professionally applied software and hardware builds.",
    accentTone: "yellow",
    emptyStateTitle: "Open for OJT & Industry Builds",
    emptyStateBody:
      "Reserved for upcoming On-the-Job Training (OJT), internship projects, and applied industry engineering outputs.",
    emptyActionLabel: "Discuss an Opportunity",
    emptyActionHref: "#contact",
  },
  {
    suit: "clubs",
    symbol: "♣",
    suitName: "Clubs",
    title: "Ideas & Experiments",
    tagline: "Prototypes & Concepts",
    description:
      "Early prototypes, experimental concepts, and upcoming AI and tooling projects currently in planning.",
    accentTone: "violet",
    emptyStateTitle: "Experimental Deck",
    emptyStateBody:
      "Upcoming engineering prototypes and concepts are documented here as they evolve.",
    emptyActionLabel: "Share an Idea",
    emptyActionHref: "#contact",
  },
];

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "motorcycle-engine-fault-detection",
    code: "EMBEDDED SYSTEMS",
    suit: "spades",
    courtRank: "KING",
    title: "Motorcycle Engine Fault Detection System",
    subtitle:
      "Real-Time Automatic Motorcycle Engine Fault Detection Using Engine Telemetry and Exhaust Emission Analysis",
    shortDescription:
      "Real-time fault inference combining motorcycle ECU telemetry, exhaust emission sensors, and forward-chaining rules.",
    statusBadge: "Undergraduate Thesis · In Development",
    description:
      "An ongoing undergraduate thesis project focused on developing a system that identifies potential motorcycle engine abnormalities through engine telemetry and exhaust emission measurements. The proposed system combines data from the motorcycle's electronic control system and external sensors with a rule-based expert system to identify selected engine fault conditions.",
    problemStatement:
      "Early motorcycle engine abnormalities are often missed until mechanical failure occurs, especially when diagnostics rely solely on manual inspection rather than real-time telemetry paired with exhaust analysis.",
    roleSummary:
      "Computer Engineering thesis team member contributing to telemetry acquisition, sensor interfacing, and forward-chaining fault detection logic.",
    technologiesLabel: "Technologies & Concepts",
    technologies: [
      "Embedded Systems",
      "Engine Telemetry",
      "Sensors",
      "Rule-Based Expert Systems",
      "Forward Chaining",
    ],
    contributionsLabel: "Project Focus",
    contributions: [
      "Monitoring selected engine parameters",
      "Collecting exhaust emission measurements",
      "Developing rule-based fault detection logic",
      "Identifying selected abnormal operating conditions",
      "Integrating hardware and software components",
    ],
    keyFeatures: [
      "Dual-signal acquisition combining motorcycle electronic control telemetry with external exhaust emission readings",
      "Forward-chaining rule-based inference engine structured to flag selected abnormal operating states",
      "Hardware–software diagnostic pipeline designed for real-time parameter monitoring",
    ],
    lessonsLearned: [
      "Translating physical engine operating conditions into deterministic rule thresholds requires careful hardware calibration and repeatable test baselines.",
      "Bridging embedded sensor acquisition with clear diagnostic reasoning demands tight alignment between electrical interfacing and software architecture.",
    ],
    primaryActionLabel: "View Research / Project Documentation",
    liveUrl: null,
    embedLivePreview: false,
    repoUrl: null,
    docUrl: null,
    previewImage: null,
    blueprintKind: "telemetry",
    accentTone: "violet",
  },
  {
    id: "smart-parking-ocr",
    code: "COMPUTER VISION",
    suit: "spades",
    courtRank: "ACE",
    title: "Smart Parking OCR",
    subtitle: "Automated License Plate Recognition for Smart Parking",
    shortDescription:
      "Automated vehicle license plate detection and optical character recognition pipeline for parking monitoring.",
    description:
      "A computer vision-based project that explores automated license plate recognition for parking applications. The system uses image processing and optical character recognition to identify license plate information from captured vehicle images.",
    problemStatement:
      "Manual parking entry logging is slow and error-prone; automating plate detection and text extraction streamlines vehicle monitoring via camera feeds.",
    roleSummary:
      "Academic project collaborator working on image preprocessing, OCR pipeline integration, and dataset workflows.",
    technologiesLabel: "Technologies",
    technologies: ["Python", "OpenCV", "EasyOCR", "Roboflow"],
    contributionsLabel: "Key Contributions",
    contributions: [
      "Explored image processing and computer vision techniques",
      "Integrated OCR for text recognition",
      "Worked with Roboflow for model and dataset-related workflows",
      "Applied computer vision to a practical parking use case",
    ],
    keyFeatures: [
      "Vehicle image preprocessing and plate localization using OpenCV and Roboflow dataset workflows",
      "Automated alphanumeric plate extraction powered by EasyOCR",
      "Structured monitoring flow suited for smart parking access logging",
    ],
    lessonsLearned: [
      "Lighting variance, viewing angles, and motion blur strongly affect OCR reliability, making image preprocessing just as important as the recognition model.",
    ],
    primaryActionLabel: "View Project",
    secondaryActionLabel: "GitHub Repository",
    liveUrl: null,
    embedLivePreview: false,
    repoUrl:
      "https://github.com/mrnatrenchi/Plate-Number-Recognition-Monitoring-System",
    docUrl: null,
    previewImage: "/images/projects/smart-parking-01-guard.png",
    previewGallery: [
      {
        src: "/images/projects/smart-parking-01-guard.png",
        label: "Guard Monitoring Feed",
      },
      {
        src: "/images/projects/smart-parking-02-history.png",
        label: "Active & History Logs",
      },
      {
        src: "/images/projects/smart-parking-03-admin.png",
        label: "Admin Overview",
      },
      {
        src: "/images/projects/smart-parking-04-shifts.png",
        label: "Guard Shift Cash Audit",
      },
    ],
    blueprintKind: "ocr",
    accentTone: "cyan",
  },
  {
    id: "smokefree",
    code: "WEB APPLICATION",
    suit: "spades",
    courtRank: "QUEEN",
    title: "SmokeFree",
    subtitle: "A Nicotine Withdrawal Monitoring and Self-Management System",
    shortDescription:
      "Flask web application organizing nicotine craving logs, symptoms, and coping progress with core data structures.",
    description:
      "SmokeFree is a web-based application designed to help users monitor nicotine cravings, withdrawal experiences, and personal coping progress. The system allows users to record cravings, anxiety levels, withdrawal symptoms, triggers, and coping strategies. It also incorporates data structures to organize and manage monitoring records.",
    problemStatement:
      "Individuals managing nicotine withdrawal often lack a structured, accessible way to log cravings, anxiety triggers, and coping habits over time.",
    roleSummary:
      "Academic developer responsible for the Flask web interface, JSON persistence, and linked list, queue, and stack record management.",
    technologiesLabel: "Technologies",
    technologies: ["Python", "Flask", "JSON", "Data Structures"],
    contributionsLabel: "Key Contributions",
    contributions: [
      "Developed a web-based monitoring interface",
      "Implemented user input and withdrawal tracking",
      "Worked with linked lists, queues, and stacks",
      "Organized monitoring data using JSON",
    ],
    keyFeatures: [
      "Structured logging for cravings, anxiety levels, withdrawal symptoms, triggers, and coping strategies",
      "Record management backed by linked lists, queues, and stacks for ordered tracking",
      "Lightweight Flask backend storing structured monitoring sessions in JSON",
    ],
    lessonsLearned: [
      "Applying classical data structures inside a live web interface clarifies how memory organization directly shapes responsiveness and data traversal.",
    ],
    primaryActionLabel: "View Project",
    secondaryActionLabel: "GitHub Repository",
    liveUrl: null,
    embedLivePreview: false,
    repoUrl:
      "https://github.com/mrnatrenchi/Nicotine-Withdrawal-Monitoring-System",
    docUrl: null,
    previewImage: "/images/projects/smokefree-01-dashboard.png",
    previewGallery: [
      {
        src: "/images/projects/smokefree-01-dashboard.png",
        label: "Dashboard Overview",
      },
      {
        src: "/images/projects/smokefree-02-daily-log.png",
        label: "Daily Symptom Log",
      },
      {
        src: "/images/projects/smokefree-03-insights.png",
        label: "Insights & Top Metrics",
      },
      {
        src: "/images/projects/smokefree-04-progress.png",
        label: "Recovery Progress",
      },
    ],
    blueprintKind: "monitoring",
    accentTone: "violet",
  },
  {
    id: "agriguard",
    code: "IOT SYSTEM",
    suit: "spades",
    title: "AgriGuard",
    subtitle: "IoT-Based Agricultural Monitoring System",
    shortDescription:
      "Connected ESP8266 microcontroller and sensor telemetry build streaming field metrics to Blynk.",
    description:
      "AgriGuard is an academic IoT project focused on agricultural monitoring using a microcontroller and connected monitoring platform. The project explores how connected hardware and sensor-based systems can support agricultural applications.",
    problemStatement:
      "Small-scale agricultural plots often rely on manual environmental checks; connected low-cost sensor nodes enable timely visibility into field conditions.",
    roleSummary:
      "Academic IoT team contributor focusing on ESP8266 microcontroller interfacing, sensor telemetry, and Blynk connectivity.",
    technologiesLabel: "Technologies",
    technologies: ["ESP8266", "Blynk", "IoT", "Sensors"],
    contributionsLabel: "Key Contributions",
    contributions: [
      "Worked with ESP8266 microcontroller integration",
      "Explored sensor-based data collection",
      "Used Blynk for IoT monitoring and connectivity",
      "Explored hardware-to-platform communication",
    ],
    keyFeatures: [
      "Water-level monitoring streamed to Blynk with tiered LED/buzzer warnings and a one-time flood push alert",
      "LDR-activated night radar: a servo sweeps an HC-SR04 ultrasonic sensor 0°–180° to detect intruders within 30 cm",
      "Blynk LCD status, intruder indicator, and a remote manual switch to disable the radar",
    ],
    lessonsLearned: [
      "Reliable Wi-Fi reconnection handling and clean sensor calibration are essential when moving IoT prototypes from breadboards toward real field conditions.",
    ],
    primaryActionLabel: "View Project",
    secondaryActionLabel: "GitHub Repository",
    liveUrl: null,
    embedLivePreview: false,
    repoUrl:
      "https://github.com/mrnatrenchi/AgriGuard-IoT-Agricultural-Monitoring-System",
    docUrl: null,
    previewImage: "/images/projects/agriguard-hardware.png",
    previewFit: "contain",
    blueprintKind: "iot",
    accentTone: "cyan",
  },
  {
    id: "steam-sense",
    code: "BIG DATA & NLP",
    suit: "spades",
    title: "Steam-Sense Game Review Analysis System",
    subtitle: "Large-Scale Player Review Filtering and Sentiment Pipeline",
    shortDescription:
      "NLP and LLM-assisted sentiment analysis pipeline filtering noisy player reviews into structured signals.",
    description:
      "An academic data processing and NLP project focused on filtering noisy game player reviews and extracting reliable sentiment signals at scale using structured dataset preprocessing, model training, and quality-assurance testing.",
    problemStatement:
      "High-volume player review streams contain heavy noise, spam, and sarcasm that obscure genuine product feedback unless filtered systematically.",
    roleSummary:
      "Dataset preprocessing, model training, and QA testing contributor within the project team.",
    technologiesLabel: "Technologies",
    technologies: ["Python", "Data Preprocessing", "NLP / LLM", "QA Testing"],
    contributionsLabel: "Key Contributions",
    contributions: [
      "Prepared and cleaned raw player review datasets",
      "Contributed to sentiment model training workflows",
      "Conducted QA testing on filtered sentiment outputs",
    ],
    keyFeatures: [
      "Automated dataset preprocessing to normalize and filter noisy review text",
      "Sentiment classification pipeline extracting actionable player feedback signals",
      "End-to-end validation checks verifying classification accuracy across review slices",
    ],
    lessonsLearned: [
      "Data hygiene and systematic QA testing have as much impact on downstream NLP reliability as the underlying model choice.",
    ],
    primaryActionLabel: "View Project",
    secondaryActionLabel: "GitHub Repository",
    liveUrl: null,
    embedLivePreview: false,
    repoUrl:
      "https://github.com/mrnatrenchi/Steam-Sense-Game-Review-Analysis-System",
    docUrl: null,
    previewImage: "/images/projects/steam-sense-01-overview.png",
    previewGallery: [
      {
        src: "/images/projects/steam-sense-01-overview.png",
        label: "Dashboard Overview",
      },
      {
        src: "/images/projects/steam-sense-02-analysis.png",
        label: "Game Sentiment Analysis",
      },
      {
        src: "/images/projects/steam-sense-03-aspects.png",
        label: "RoBERTa Aspect Analysis",
      },
      {
        src: "/images/projects/steam-sense-04-reviews.png",
        label: "Representative Reviews",
      },
    ],
    blueprintKind: "nlp",
    accentTone: "violet",
  },
  {
    id: "ai-study-rubric-exam-generator",
    code: "PROTOTYPE CONCEPT",
    suit: "clubs",
    courtRank: "JACK",
    title: "AI Study & Rubric Exam Generator",
    subtitle: "Automated Study Reviewer and Rubric-Aligned Practice Exam Builder",
    shortDescription:
      "Experimental web tool concept converting course PDFs into structured reviewers and rubric-aligned practice exams.",
    statusBadge: "Concept · In Planning",
    description:
      "An experimental software concept designed to parse course PDF handouts directly in the browser and transform dense lecture material into structured study reviewers and rubric-aligned practice assessments.",
    problemStatement:
      "Students spend hours reformatting long lecture PDFs into testable questions rather than actively practicing against grading rubrics.",
    roleSummary:
      "Independent concept design and planned architecture exploring client-side document parsing and generative study workflows.",
    technologiesLabel: "Technologies & Concepts",
    technologies: [
      "Next.js",
      "Gemini API",
      "Client-Side PDF Parsing",
      "localStorage",
    ],
    contributionsLabel: "Project Focus",
    contributions: [
      "Designing client-side PDF ingestion without heavy server storage",
      "Structuring rubric-aligned exam prompt schemas",
      "Planning local study progress persistence",
    ],
    keyFeatures: [
      "Browser-side PDF text extraction keeping study documents lightweight and private",
      "Rubric-aware question synthesis aligned to engineering exam formats",
      "Session persistence via localStorage for repeat self-testing",
    ],
    lessonsLearned: [
      "Constraining generative outputs to strict rubrics and verifiable source chunks prevents off-topic study questions.",
    ],
    primaryActionLabel: "Inspect Concept",
    liveUrl: null,
    embedLivePreview: false,
    repoUrl: null,
    docUrl: null,
    previewImage: null,
    blueprintKind: "rubric",
    accentTone: "cyan",
  },
  {
    id: "voice-ai-startup-pitch-coach",
    code: "PROTOTYPE CONCEPT",
    suit: "clubs",
    courtRank: "JACK",
    title: "Voice AI Startup Pitch Coach",
    subtitle: "Interactive Voice Judge Scorecard and Live Q&A Simulator",
    shortDescription:
      "Experimental voice-driven pitch rehearsal simulator combining judge scorecards with dynamic Q&A follow-ups.",
    statusBadge: "Concept · In Planning",
    description:
      "An experimental concept inspired by student pitch mentoring, simulating live competition judge scorecards and challenging Q&A sessions via browser speech synthesis and recognition.",
    problemStatement:
      "Student teams rarely get realistic, high-pressure Q&A rehearsal against structured judging rubrics before stepping onto a pitch stage.",
    roleSummary:
      "Concept creator extending peer-mentoring experience in pitch structure into an interactive voice rehearsal workflow.",
    technologiesLabel: "Technologies & Concepts",
    technologies: [
      "Web Speech API",
      "Gemini API",
      "Judge Scorecard",
      "Q&A Simulator",
    ],
    contributionsLabel: "Project Focus",
    contributions: [
      "Mapping competition judging criteria into structured feedback scorecards",
      "Exploring real-time browser speech input and follow-up question prompts",
      "Designing concise post-pitch critique summaries",
    ],
    keyFeatures: [
      "Browser-native voice capture via Web Speech API for hands-free pitch delivery",
      "Dynamic judge Q&A follow-ups targeting gaps in problem-solution clarity",
      "Structured scorecard breakdown highlighting pacing, structure, and technical clarity",
    ],
    lessonsLearned: [
      "Combining low-latency browser speech APIs with tightly scoped rubric prompts makes practice sessions feel responsive rather than scripted.",
    ],
    primaryActionLabel: "Inspect Concept",
    liveUrl: null,
    embedLivePreview: false,
    repoUrl: null,
    docUrl: null,
    previewImage: null,
    blueprintKind: "voice",
    accentTone: "violet",
  },
];

export const CREDENTIALS_HEADER = {
  label: "CREDENTIALS",
  headline: "Continuous Learning and Development",
  subtitle:
    "A record of academic achievements, technical training, certifications, and professional development.",
} as const;

export const CREDENTIAL_TRACKS: readonly CredentialTrack[] = [
  {
    id: "software-cpe",
    label: "Software & Computer Engineering",
    shortLabel: "Software & CpE",
    description: "Programming, data analytics, embedded, and computing certifications.",
  },
  {
    id: "outside-cpe",
    label: "Outside Software & CpE",
    shortLabel: "Beyond CpE",
    description: "Digital skills, marketing, communication, and multidisciplinary training.",
  },
  {
    id: "seminars",
    label: "Seminars & Workshops",
    shortLabel: "Seminars",
    description: "Technical workshops, engineering seminars, and hands-on sessions.",
  },
  {
    id: "achievements",
    label: "Achievements & Scholarships",
    shortLabel: "Achievements",
    description: "Academic honors, scholarships, and institutional recognitions.",
  },
];

export const CREDENTIALS: readonly CredentialItem[] = [
  {
    id: "datacamp-associate-data-analyst",
    track: "software-cpe",
    category: "Certifications and Training",
    accent: "crimson",
    title: "Associate Data Analyst",
    issuer: "DataCamp",
    subtitle: "Verified Professional Data Analytics Certification",
    issuedDate: "Oct 9, 2026",
    credentialId: "DAA0014593944866",
    verifyUrl: "https://www.datacamp.com/certificate/DAA0014593944866",
    certificateImage: "/images/certs/datacamp-associate-data-analyst.png",
    certificatePdf: "/images/certs/datacamp-associate-data-analyst.pdf",
    verified: true,
  },
  {
    id: "datacamp-intro-to-python",
    track: "software-cpe",
    category: "Certifications and Training",
    accent: "crimson",
    title: "Introduction to Python",
    issuer: "DataCamp",
    subtitle: "Statement of Accomplishment · 4-Hour Course",
    issuedDate: "Sep 11, 2026",
    credentialId: "49,679,483",
    verifyUrl: null,
    certificateImage: "/images/certs/datacamp-intro-to-python.png",
    certificatePdf: "/images/certs/datacamp-intro-to-python.pdf",
    verified: true,
  },
  {
    id: "picspro-official-member",
    track: "software-cpe",
    category: "Certifications and Training",
    accent: "crimson",
    title: "Official & Active Member, PICSPRO",
    issuer: "Philippine Institute of Cyber Security Professionals",
    subtitle: "Official Cybersecurity Organization Membership · Pasig City",
    issuedDate: "Nov 26, 2026",
    credentialId: "4793 - 2026",
    verifyUrl: null,
    certificateImage: "/images/certs/picspro-official-member.png",
    certificatePdf: "/images/certs/picspro-official-member.pdf",
    verified: true,
  },
  {
    id: "dict-va-smm",
    track: "outside-cpe",
    category: "Certifications and Training",
    accent: "crimson",
    title: "Virtual Assistant Training: Social Media Marketing 2.0",
    issuer: "DICT (Department of Information and Communications Technology)",
    subtitle: "80-Hour SPARK Technical Training · 94.18% Grade · Region IV-A",
    issuedDate: "Dec 15, 2026",
    credentialId: "DICTR4A-SPARK-CC-2026-0528",
    verifyUrl: "https://tinyurl.com/25co38u9",
    certificateImage: "/images/certs/dict-spark-va-smm.png",
    certificatePdf: "/images/certs/dict-spark-va-smm.pdf",
    verified: true,
  },
  {
    id: "project-resist-astra-picspro",
    track: "seminars",
    category: "Certifications and Training",
    accent: "crimson",
    title: "Project RESIST: Resilience Against Emerging Security Threats",
    issuer: "ASTRA Developers BatStateU & PICSPRO",
    subtitle: "Certificate of Participation · Cybersecurity Awareness & Resilience",
    issuedDate: "Nov 26, 2026",
    credentialId: null,
    verifyUrl: null,
    certificateImage: "/images/certs/project-resist-astra-picspro.png",
    certificatePdf: "/images/certs/project-resist-astra-picspro.pdf",
    verified: true,
  },
  {
    id: "cursor-circuit-pitching",
    track: "seminars",
    category: "Certifications and Training",
    accent: "crimson",
    title: "CIRCUIT: Pitching Trial Session",
    issuer: "CURSOR, Batangas State University",
    subtitle: "Certificate of Recognition · Robotics, Coding, Innovation & Talent",
    issuedDate: "Nov 30, 2025",
    credentialId: null,
    verifyUrl: null,
    certificateImage: "/images/certs/cursor-circuit-pitching.jpg",
    verified: true,
  },
];

export const EXPERIENCE_HEADER = {
  label: "EXPERIENCE",
  headline: "Learning Beyond the Classroom",
  subtitle:
    "My development as an aspiring engineer also comes from collaboration, leadership, and opportunities to communicate technical ideas.",
} as const;

export const EXPERIENCE_GROUPS: readonly ExperienceGroup[] = [
  {
    id: "industry-experience",
    categoryLabel: "Industry Experience",
    timeframeLabel: "OJT / Upcoming Placement",
    entries: [
      {
        id: "ojt-placement",
        title: "On-the-Job Training (OJT) & Engineering Internship",
        description:
          "Actively seeking an industry placement in software development, embedded systems, IoT, or hardware–software integration to contribute to real engineering workflows and learn alongside experienced teams.",
        tag: "Open for Opportunities",
        highlights: [
          "Software & Application Development",
          "Embedded Systems & Hardware–Software Integration",
          "Computer Vision & Data Systems",
        ],
      },
    ],
  },
  {
    id: "academic-organizational",
    categoryLabel: "Academic and Organizational Involvement",
    timeframeLabel: "Undergraduate · BSU",
    entries: [
      {
        id: "peer-mentoring",
        title: "Peer Mentoring",
        description:
          "Participated in mentoring activities, including topics on pitch structure and content development.",
        tag: "Mentorship & Communication",
        stories: [
          {
            id: "mentoring-01",
            image: null,
            momentLabel: "Pitch Structure Coaching",
            locationLabel: "Student Mentoring Session",
            caption:
              "Guiding student teams on narrative clarity, problem-solution framing, and pitch flow.",
          },
          {
            id: "mentoring-02",
            image: null,
            momentLabel: "Content & Deck Review",
            locationLabel: "BSU Engineering Community",
            caption:
              "Reviewing slide storytelling and helping peers communicate technical ideas clearly.",
          },
        ],
      },
      {
        id: "hosting",
        title: "Hosting",
        description:
          "Event hosting, program facilitation, and student engagement across academic and organizational gatherings.",
        tag: "Leadership",
        stories: [
          {
            id: "hosting-01",
            image: "/images/experience/hosting-01.jpg",
            momentLabel: "On Stage · Host",
            locationLabel: "Batangas State University",
            caption:
              "Facilitating academic and professional growth programs on stage with energy and poise.",
          },
          {
            id: "hosting-02",
            image: "/images/experience/hosting-02.jpg",
            imagePosition: "62% 20%",
            momentLabel: "Program Flow",
            locationLabel: "Alangilan Campus",
            caption:
              "Co-hosting technical seminars and keeping speaker transitions and scripts running smoothly.",
          },
          {
            id: "hosting-03",
            image: "/images/experience/hosting-03.jpg",
            imagePosition: "100% 50%",
            momentLabel: "Backstage Prep",
            locationLabel: "BSU Auditorium",
            caption:
              "Mic checks and script coordination alongside co-host before opening the session.",
          },
          {
            id: "hosting-04",
            image: "/images/experience/hosting-04.jpg",
            momentLabel: "Full House · BSU",
            locationLabel: "Batangas State University",
            caption:
              "Engaging a packed auditorium of Computer Engineering students throughout the seminar.",
          },
        ],
      },
      {
        id: "academic-collaboration",
        title: "Academic Project Collaboration",
        description:
          "Worked with team members on multidisciplinary engineering and computing projects.",
        tag: "Multidisciplinary Teams",
        stories: [
          {
            id: "collab-01",
            image: "/images/experience/collab-01.jpg",
            momentLabel: "Network Redesign",
            locationLabel: "BSU Computer Lab",
            caption:
              "Presenting the St. Bridget College Network Redesign project alongside teammates and faculty adviser.",
          },
          {
            id: "collab-02",
            image: "/images/experience/collab-02.jpg",
            momentLabel: "Prototype Build",
            locationLabel: "Team Build Session",
            caption:
              "Late-night hardware integration and scale-model prototype assembly with Computer Engineering teammates.",
          },
          {
            id: "collab-03",
            image: "/images/experience/collab-03.jpg",
            momentLabel: "MCU & Sensors",
            locationLabel: "Bench Testing",
            caption:
              "Testing microcontroller circuits, servo actuators, ultrasonic sensors, and LCD feedback with live firmware.",
          },
          {
            id: "collab-04",
            image: "/images/experience/collab-04.jpg",
            momentLabel: "PCB & Soldering",
            locationLabel: "Electronics Bench",
            caption:
              "Hand-soldering custom etched PCBs and validating circuit continuity across breadboard prototypes.",
          },
          {
            id: "collab-05",
            image: "/images/experience/collab-05.jpg",
            momentLabel: "ESP32 Smart Home",
            locationLabel: "PlatformIO · Firmware",
            caption:
              "Pairing the smart-home hardware scale model with ESP32-S3 voice-assistant firmware in VS Code.",
          },
          {
            id: "collab-06",
            image: "/images/experience/collab-06.jpg",
            momentLabel: "PCB Drilling",
            locationLabel: "Board Fabrication",
            caption:
              "Precision micro-drilling through-hole pads on custom-etched copper circuit boards.",
          },
        ],
      },
    ],
  },
];

export const CONTACT_CONTENT = {
  label: "CONTACT",
  availability: "Available for OJT & Engineering Opportunities",
  headline: "Let's Connect.",
  body: "I am open to opportunities that allow me to learn, collaborate, and contribute to meaningful technology projects. Whether it's software development, embedded systems, hardware–software integration, or other areas of engineering, I would be glad to connect.",
  motto:
    "Curiosity leads to discovery. Engineering turns discovery into possibility.",
} as const;

export const FOOTER_FOCUS_AREAS: readonly string[] = [
  "Software Development",
  "Embedded Systems",
  "IoT & Hardware",
  "Computer Vision",
];
