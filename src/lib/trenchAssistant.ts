import {
  ABOUT_CONTENT,
  CONTACT_CONTENT,
  CREDENTIALS,
  EDUCATION_CONTENT,
  EXPERIENCE_GROUPS,
  HERO_CONTENT,
  PROFILE,
  PROJECTS,
  SKILL_MARQUEE_ROWS,
} from "@/data/portfolio";

export type TrenchAction =
  | { type: "scroll"; targetId: string; label: string }
  | { type: "project"; projectId: string; label: string }
  | { type: "message"; label: string; preset?: string }
  | { type: "resume"; label: string }
  | { type: "link"; href: string; label: string };

export interface TrenchReply {
  text: string;
  bullets?: readonly string[];
  actions?: readonly TrenchAction[];
  followUps?: readonly string[];
}

export const TRENCH_QUICK_PROMPTS = [
  "What is Marian's thesis about?",
  "Summarize her tech stack",
  "Show verified certifications",
  "Is she open for OJT?",
] as const;

export const TRENCH_WELCOME_REPLY: TrenchReply = {
  text: "Hi! I'm Trench, Marian Mindoro's portfolio assistant. Ask me about her engineering projects, undergraduate thesis, tech stack, verified credentials, or OJT availability.",
  followUps: [...TRENCH_QUICK_PROMPTS],
};

function matchesAny(haystack: string, keywords: readonly string[]): boolean {
  return keywords.some((kw) => haystack.includes(kw));
}

/**
 * Pure, grounded portfolio assistant responder backed strictly by Marian's real
 * data in `src/data/portfolio.ts` — never fabricates links, roles, or awards.
 */
export function generateTrenchReply(rawQuery: string): TrenchReply {
  const q = rawQuery.trim().toLowerCase();

  if (!q) {
    return TRENCH_WELCOME_REPLY;
  }

  // 1. Specific project deep-dives
  if (
    matchesAny(q, [
      "thesis",
      "motorcycle",
      "engine",
      "fault",
      "telemetry",
      "exhaust",
      "emission",
      "forward chaining",
      "expert system",
    ])
  ) {
    const thesis = PROJECTS.find(
      (p) => p.id === "motorcycle-engine-fault-detection"
    )!;
    return {
      text: `${thesis.title} is Marian's ongoing undergraduate thesis (${thesis.statusBadge}). It combines motorcycle electronic telemetry with external exhaust emission sensors and a forward-chaining rule-based expert system to detect abnormal engine conditions in real time.`,
      bullets: thesis.contributions.slice(0, 4),
      actions: [
        { type: "project", projectId: thesis.id, label: "Inspect Thesis Card" },
        { type: "scroll", targetId: "projects", label: "View Projects" },
      ],
      followUps: ["What other projects has she built?", "What's her hardware stack?"],
    };
  }

  if (
    matchesAny(q, [
      "parking",
      "ocr",
      "plate",
      "license",
      "opencv",
      "easyocr",
      "roboflow",
      "computer vision",
    ])
  ) {
    const proj = PROJECTS.find((p) => p.id === "smart-parking-ocr")!;
    return {
      text: `${proj.title} (${proj.subtitle}) uses Python, OpenCV, EasyOCR, and Roboflow to capture vehicle frames, process plates, and extract license plate text for automated parking monitoring.`,
      bullets: proj.contributions,
      actions: [
        { type: "project", projectId: proj.id, label: "Open Project Details" },
        ...(proj.repoUrl
          ? [{ type: "link" as const, href: proj.repoUrl, label: "GitHub Repo" }]
          : []),
      ],
      followUps: ["Tell me about SmokeFree", "What is Marian's thesis about?"],
    };
  }

  if (
    matchesAny(q, [
      "smokefree",
      "smoke",
      "nicotine",
      "craving",
      "withdrawal",
      "flask",
      "linked list",
    ])
  ) {
    const proj = PROJECTS.find((p) => p.id === "smokefree")!;
    return {
      text: `${proj.title} is a Flask web application that helps users log nicotine cravings, anxiety levels, symptoms, triggers, and coping strategies while organizing monitoring history with linked lists, queues, stacks, and JSON storage.`,
      bullets: proj.contributions,
      actions: [
        { type: "project", projectId: proj.id, label: "Open Project Details" },
        ...(proj.repoUrl
          ? [{ type: "link" as const, href: proj.repoUrl, label: "GitHub Repo" }]
          : []),
      ],
      followUps: ["Tell me about Smart Parking OCR", "Summarize her tech stack"],
    };
  }

  if (
    matchesAny(q, ["agriguard", "agri", "farm", "iot", "esp8266", "blynk"])
  ) {
    const proj = PROJECTS.find((p) => p.id === "agriguard")!;
    return {
      text: `${proj.title} (${proj.subtitle}) is an academic IoT build connecting an ESP8266 microcontroller and environmental/field sensors to Blynk for remote monitoring and alerting.`,
      bullets: proj.contributions,
      actions: [
        { type: "project", projectId: proj.id, label: "Open Project Details" },
        ...(proj.repoUrl
          ? [{ type: "link" as const, href: proj.repoUrl, label: "GitHub Repo" }]
          : []),
      ],
      followUps: ["What is Marian's thesis about?", "What hardware tools does she use?"],
    };
  }

  if (matchesAny(q, ["steam", "nlp", "sentiment", "review"])) {
    const proj = PROJECTS.find((p) => p.id === "steam-sense");
    if (proj) {
      return {
        text: `${proj.title}: ${proj.shortDescription}`,
        bullets: proj.contributions.slice(0, 3),
        actions: [
          { type: "project", projectId: proj.id, label: "Open Project Details" },
          ...(proj.repoUrl
            ? [{ type: "link" as const, href: proj.repoUrl, label: "GitHub Repo" }]
            : []),
        ],
        followUps: ["Show all projects", "Summarize her tech stack"],
      };
    }
  }

  if (matchesAny(q, ["rubric", "exam", "voice", "pitch coach"])) {
    const id = q.includes("voice") || q.includes("pitch")
      ? "voice-ai-startup-pitch-coach"
      : "ai-study-rubric-exam-generator";
    const proj = PROJECTS.find((p) => p.id === id);
    if (proj) {
      return {
        text: `${proj.title}: ${proj.shortDescription}`,
        bullets: proj.contributions.slice(0, 3),
        actions: [
          { type: "project", projectId: proj.id, label: "Open Project Details" },
        ],
        followUps: ["Show all projects", "Is she open for OJT?"],
      };
    }
  }

  // 2. OJT / Internship / Hiring / Availability / Résumé
  if (
    matchesAny(q, [
      "ojt",
      "intern",
      "hire",
      "hiring",
      "available",
      "availability",
      "opportunity",
      "opportunities",
      "job",
      "work with",
      "resume",
      "résumé",
      "cv",
    ])
  ) {
    const actions: TrenchAction[] = [
      { type: "resume", label: "Request Résumé" },
      {
        type: "message",
        label: "Send a Message",
        preset:
          "Hi Marian, I'd like to discuss an OJT / engineering opportunity with you.",
      },
    ];
    if (PROFILE.linkedinUrl) {
      actions.push({
        type: "link",
        href: PROFILE.linkedinUrl,
        label: "LinkedIn",
      });
    }
    return {
      text: `Yes! Marian is actively open for OJT and engineering internship opportunities (${CONTACT_CONTENT.availability}). She is looking to contribute across software development, embedded systems, IoT, computer vision, and hardware–software integration.`,
      bullets: [
        "Fourth-year BS Computer Engineering at Batangas State University – TNEU",
        "Hands-on across Python, C/C++, Flask, OpenCV, ESP8266, and PostgreSQL",
        "Based in Batangas City, Philippines (PHT / UTC+8)",
      ],
      actions,
      followUps: ["Show verified certifications", "What is Marian's thesis about?"],
    };
  }

  // 3. Credentials / Certifications
  if (
    matchesAny(q, [
      "cert",
      "credential",
      "datacamp",
      "picspro",
      "dict",
      "resist",
      "circuit",
      "seminar",
      "workshop",
      "badge",
      "award",
    ])
  ) {
    const dataCamp = CREDENTIALS.find(
      (c) => c.id === "datacamp-associate-data-analyst"
    );
    const actions: TrenchAction[] = [
      { type: "scroll", targetId: "credentials", label: "View Credentials" },
    ];
    if (dataCamp?.verifyUrl) {
      actions.push({
        type: "link",
        href: dataCamp.verifyUrl,
        label: "Verify DataCamp",
      });
    }
    return {
      text: `Marian holds ${CREDENTIALS.length} verified credentials spanning Software & CpE, digital skills training, and cybersecurity/engineering seminars:`,
      bullets: CREDENTIALS.map(
        (c) =>
          `${c.title} (${c.issuer}${c.issuedDate ? `, ${c.issuedDate}` : ""})`
      ),
      actions,
      followUps: ["Summarize her tech stack", "Is she open for OJT?"],
    };
  }

  // 4. Tech Stack / Skills
  if (
    matchesAny(q, [
      "skill",
      "stack",
      "tech",
      "language",
      "tool",
      "python",
      "c++",
      "postgres",
      "sql",
      "spark",
      "hadoop",
      "hardware",
      "software",
      "microcontroller",
    ])
  ) {
    return {
      text: "Marian works across software engineering, data systems, computer vision, and embedded hardware:",
      bullets: SKILL_MARQUEE_ROWS.map(
        (row) =>
          `${row.category}: ${row.items.map((item) => item.name).join(", ")}`
      ),
      actions: [
        { type: "scroll", targetId: "skills", label: "Explore Tech Stack" },
        { type: "scroll", targetId: "projects", label: "See Projects" },
      ],
      followUps: ["What is Marian's thesis about?", "Show verified certifications"],
    };
  }

  // 5. Projects overview
  if (
    matchesAny(q, [
      "project",
      "work",
      "portfolio",
      "build",
      "built",
      "deck",
      "card",
      "github",
    ])
  ) {
    return {
      text: `Marian's Wonderland Card Deck showcases ${PROJECTS.length} engineering projects across Group Projects (♠) and Ideas & Experiments (♣):`,
      bullets: PROJECTS.slice(0, 5).map(
        (p) => `${p.title} (${p.code}): ${p.shortDescription}`
      ),
      actions: [
        { type: "scroll", targetId: "projects", label: "Open Card Deck" },
        { type: "link", href: PROFILE.githubUrl, label: "GitHub Profile" },
      ],
      followUps: [
        "What is Marian's thesis about?",
        "Tell me about Smart Parking OCR",
      ],
    };
  }

  // 6. Education / School / Orgs
  if (
    matchesAny(q, [
      "school",
      "university",
      "bsu",
      "batangas",
      "study",
      "education",
      "degree",
      "course",
      "major",
      "college",
      "icpep",
      "cursor",
      "org",
    ])
  ) {
    return {
      text: `Marian is pursuing a ${EDUCATION_CONTENT.degree} (${EDUCATION_CONTENT.status}) at ${EDUCATION_CONTENT.school} (${EDUCATION_CONTENT.campus}).`,
      bullets: [
        `Student Organizations: ${EDUCATION_CONTENT.organizations
          .map((o) => `${o.shortName} (${o.fullName})`)
          .join(" · ")}`,
        `Academic Focus: ${EDUCATION_CONTENT.academicFocus.slice(0, 5).join(", ")}`,
      ],
      actions: [
        { type: "scroll", targetId: "about", label: "View Education" },
        { type: "scroll", targetId: "experience", label: "Campus Experience" },
      ],
      followUps: ["Tell me about her campus experience", "Is she open for OJT?"],
    };
  }

  // 7. Experience / Hosting / Mentoring / Leadership
  if (
    matchesAny(q, [
      "experience",
      "host",
      "hosting",
      "mentor",
      "mentoring",
      "leadership",
      "collab",
      "team",
      "involvement",
      "campus",
    ])
  ) {
    const campusEntries =
      EXPERIENCE_GROUPS.find((g) => g.id === "academic-organizational")
        ?.entries ?? [];
    return {
      text: "Beyond coursework, Marian builds communication and engineering leadership through campus involvement at Batangas State University:",
      bullets: campusEntries.map((e) => `${e.title} (${e.tag}): ${e.description}`),
      actions: [
        { type: "scroll", targetId: "experience", label: "View Experience" },
      ],
      followUps: ["Is she open for OJT?", "Show verified certifications"],
    };
  }

  // 8. Contact / Socials / Location
  if (
    matchesAny(q, [
      "contact",
      "reach",
      "email",
      "linkedin",
      "message",
      "connect",
      "location",
      "where",
      "philippines",
    ])
  ) {
    const actions: TrenchAction[] = [
      { type: "message", label: "Send a Message" },
      { type: "link", href: PROFILE.githubUrl, label: "GitHub" },
    ];
    if (PROFILE.linkedinUrl) {
      actions.push({
        type: "link",
        href: PROFILE.linkedinUrl,
        label: "LinkedIn",
      });
    }
    actions.push({ type: "scroll", targetId: "contact", label: "Contact Card" });

    return {
      text: `Marian is based in ${PROFILE.location}. You can reach her directly through the built-in message composer, connect on LinkedIn, or browse her code on GitHub.`,
      bullets: [
        `GitHub: ${PROFILE.githubUrl.replace(/^https?:\/\//, "")}`,
        ...(PROFILE.linkedinUrl
          ? [
              `LinkedIn: ${PROFILE.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "")}`,
            ]
          : []),
        `Status: ${CONTACT_CONTENT.availability}`,
      ],
      actions,
      followUps: ["Is she open for OJT?", "What is Marian's thesis about?"],
    };
  }

  // 9. About Marian / Brand / Rabbit / Greeting
  if (
    matchesAny(q, [
      "hi",
      "hello",
      "hey",
      "who is",
      "about",
      "marian",
      "trench",
      "rabbit",
      "wonderland",
      "motto",
    ])
  ) {
    return {
      text: `${HERO_CONTENT.headline} (${PROFILE.brand}) is a ${HERO_CONTENT.role} at Batangas State University. ${ABOUT_CONTENT.headline} Her guiding motto: "${CONTACT_CONTENT.motto}"`,
      bullets: [
        "Focus areas: Software Development, Embedded Systems, IoT, Computer Vision & Hardware–Software Integration",
        `${PROJECTS.length} documented projects · ${CREDENTIALS.length} verified credentials`,
      ],
      actions: [
        { type: "scroll", targetId: "about", label: "About Marian" },
        { type: "scroll", targetId: "projects", label: "Explore Projects" },
      ],
      followUps: [
        "What is Marian's thesis about?",
        "Summarize her tech stack",
        "Is she open for OJT?",
      ],
    };
  }

  // 10. Grounded polite fallback (never invents facts)
  return {
    text: "I stay strictly grounded in Marian's verified portfolio. I can answer questions about her engineering projects, thesis, tech stack, BSU Computer Engineering background, verified credentials, campus experience, or OJT contact details.",
    actions: [
      { type: "scroll", targetId: "projects", label: "Browse Projects" },
      { type: "message", label: "Ask Marian Directly" },
    ],
    followUps: [...TRENCH_QUICK_PROMPTS],
  };
}
