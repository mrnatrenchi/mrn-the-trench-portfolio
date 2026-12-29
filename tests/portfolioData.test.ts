import { describe, expect, it } from "vitest";
import {
  ABOUT_CONTENT,
  CONTACT_CONTENT,
  CREDENTIAL_TRACKS,
  CREDENTIALS,
  EDUCATION_CONTENT,
  EXPERIENCE_GROUPS,
  HERO_CONTENT,
  NAV_LINKS,
  PROFILE,
  PROJECTS,
  SKILL_MARQUEE_ROWS,
  SKILLS_FOOTNOTE,
} from "@/data/portfolio";

describe("portfolio data integrity", () => {
  it("preserves exact verbatim Hero and About identity copy with zero numbering", () => {
    expect(HERO_CONTENT.eyebrow).toBe("THE TRENCH");
    expect(HERO_CONTENT.headline).toBe("Marian Mindoro");
    expect(HERO_CONTENT.role).toBe(
      "Computer Engineering Student | Aspiring Software & Embedded Systems Developer"
    );
    expect(HERO_CONTENT.subheadline).toBe(
      "Building at the intersection of software, hardware, and intelligent technology."
    );
    expect(HERO_CONTENT.paragraphs).toHaveLength(3);
    expect(HERO_CONTENT.paragraphs[0]).toContain(
      "Batangas State University – The National Engineering University"
    );

    expect(ABOUT_CONTENT.label).toBe("ABOUT ME");
    expect(ABOUT_CONTENT.headline).toBe(
      "Curious about how things work. Driven to build how things can work better."
    );
    expect(ABOUT_CONTENT.paragraphs).toHaveLength(4);
    expect(ABOUT_CONTENT.interests).toEqual([
      "Software and Application Development",
      "Embedded Systems and Microcontrollers",
      "Internet of Things (IoT)",
      "Artificial Intelligence and Computer Vision",
      "Hardware–Software Integration",
    ]);

    expect(EDUCATION_CONTENT.degree).toBe(
      "Bachelor of Science in Computer Engineering"
    );
    expect(EDUCATION_CONTENT.campus).toBe(
      "Alangilan Campus, Batangas City, Philippines"
    );
    expect(EDUCATION_CONTENT.academicFocus).toHaveLength(7);
    expect(EDUCATION_CONTENT.organizations.map((o) => o.shortName)).toEqual([
      "ICpEP.SE",
      "CURSOR",
    ]);
  });

  it("defines all 3 marquee rows with exact 23 technologies and middle row reversed", () => {
    expect(SKILL_MARQUEE_ROWS).toHaveLength(3);
    expect(SKILL_MARQUEE_ROWS[0].direction).toBe("left");
    expect(SKILL_MARQUEE_ROWS[1].direction).toBe("right");
    expect(SKILL_MARQUEE_ROWS[2].direction).toBe("left");

    expect(SKILL_MARQUEE_ROWS[0].items.map((item) => item.name)).toEqual([
      "Python",
      "C / C++",
      "JavaScript",
      "HTML",
      "CSS",
      "Flask",
    ]);
    expect(SKILL_MARQUEE_ROWS[1].items.map((item) => item.name)).toEqual([
      "PostgreSQL",
      "SQL",
      "Apache Spark",
      "Hadoop (HDFS)",
      "JSON",
      "Data Structures",
    ]);
    expect(SKILL_MARQUEE_ROWS[2].items.map((item) => item.name)).toEqual([
      "ESP8266",
      "Microcontrollers",
      "Sensors",
      "IoT Integration",
      "OpenCV",
      "EasyOCR",
      "Roboflow",
      "Blynk",
      "Visual Studio Code",
      "Git",
      "GitHub",
    ]);
    expect(SKILLS_FOOTNOTE).toBe(
      "My experience varies across technologies. I continue to develop my proficiency through practical implementation and independent study."
    );
  });

  it("preserves all core featured projects with verbatim counts, verified GitHub URLs, and suit deck metadata", () => {
    expect(PROJECTS.length).toBeGreaterThanOrEqual(4);

    const smokeFree = PROJECTS.find((p) => p.id === "smokefree");
    const smartParking = PROJECTS.find((p) => p.id === "smart-parking-ocr");
    const agriGuard = PROJECTS.find((p) => p.id === "agriguard");
    const thesis = PROJECTS.find(
      (p) => p.id === "motorcycle-engine-fault-detection"
    );

    expect(smokeFree?.contributions).toHaveLength(4);
    expect(smokeFree?.repoUrl).toBe(
      "https://github.com/mrnatrenchi/Nicotine-Withdrawal-Monitoring-System"
    );
    expect(smartParking?.contributions).toHaveLength(4);
    expect(smartParking?.repoUrl).toBe(
      "https://github.com/mrnatrenchi/Plate-Number-Recognition-Monitoring-System"
    );
    expect(agriGuard?.contributions).toHaveLength(4);
    expect(thesis?.statusBadge).toBe("Undergraduate Thesis · In Development");
    expect(thesis?.contributions).toHaveLength(5);

    for (const p of PROJECTS) {
      expect(["spades", "hearts", "diamonds", "clubs"]).toContain(p.suit);
      expect(p.shortDescription.length).toBeGreaterThan(10);
      expect(p.problemStatement.length).toBeGreaterThan(10);
      expect(p.keyFeatures.length).toBeGreaterThanOrEqual(2);
      expect(p.lessonsLearned.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("includes verified DataCamp and DICT credentials across all four credential tracks", () => {
    expect(CREDENTIAL_TRACKS.map((t) => t.id)).toEqual([
      "software-cpe",
      "outside-cpe",
      "seminars",
      "achievements",
    ]);
    expect(CREDENTIALS).toHaveLength(6);
    expect(CREDENTIALS.every((c) => c.verified)).toBe(true);
    const dataCamp = CREDENTIALS.find(
      (c) => c.id === "datacamp-associate-data-analyst"
    );
    expect(dataCamp?.track).toBe("software-cpe");
    expect(dataCamp?.credentialId).toBe("DAA0014593944866");
    expect(dataCamp?.certificateImage).toBe(
      "/images/certs/datacamp-associate-data-analyst.png"
    );
    expect(dataCamp?.verifyUrl).toBe(
      "https://www.datacamp.com/certificate/DAA0014593944866"
    );
    const pythonCert = CREDENTIALS.find(
      (c) => c.id === "datacamp-intro-to-python"
    );
    expect(pythonCert?.track).toBe("software-cpe");
    expect(pythonCert?.verified).toBe(true);
    expect(pythonCert?.certificateImage).toBe(
      "/images/certs/datacamp-intro-to-python.png"
    );
    const picspro = CREDENTIALS.find((c) => c.id === "picspro-official-member");
    expect(picspro?.track).toBe("software-cpe");
    expect(picspro?.credentialId).toBe("4793 - 2026");
    expect(picspro?.certificateImage).toBe(
      "/images/certs/picspro-official-member.png"
    );
    const resist = CREDENTIALS.find(
      (c) => c.id === "project-resist-astra-picspro"
    );
    expect(resist?.track).toBe("seminars");
    expect(resist?.certificateImage).toBe(
      "/images/certs/project-resist-astra-picspro.png"
    );
    const circuit = CREDENTIALS.find((c) => c.id === "cursor-circuit-pitching");
    expect(circuit?.track).toBe("seminars");
    expect(circuit?.certificateImage).toBe(
      "/images/certs/cursor-circuit-pitching.jpg"
    );
    const dictCert = CREDENTIALS.find((c) => c.id === "dict-va-smm");
    expect(dictCert?.track).toBe("outside-cpe");
    expect(dictCert?.credentialId).toBe("DICTR4A-SPARK-CC-2026-0528");
    expect(dictCert?.certificateImage).toBe(
      "/images/certs/dict-spark-va-smm.png"
    );
    expect(dictCert?.certificatePdf).toBe(
      "/images/certs/dict-spark-va-smm.pdf"
    );
    expect(dictCert?.verifyUrl).toBe("https://tinyurl.com/25co38u9");
    expect(CREDENTIALS.some((c) => c.accent === "crimson")).toBe(true);
  });

  it("aligns navbar order to chapter scroll sequence and exposes zero developer placeholders or dead '#' links", () => {
    expect(NAV_LINKS.map((n) => n.href)).toEqual([
      "#about",
      "#projects",
      "#credentials",
      "#experience",
      "#contact",
    ]);
    expect(PROFILE.githubUrl).toBe("https://github.com/mrnatrenchi");
    expect(PROFILE.linkedinUrl).toBe(
      "https://www.linkedin.com/in/marian-mindoro-365aa344b"
    );
    expect(PROFILE.resumeUrl).toBe("/resume/Marian-Mindoro-Resume.pdf");
    expect(CONTACT_CONTENT.motto).toBe(
      "Curiosity leads to discovery. Engineering turns discovery into possibility."
    );
    expect(EXPERIENCE_GROUPS).toHaveLength(2);
    expect(EXPERIENCE_GROUPS.map((g) => g.id)).toEqual([
      "industry-experience",
      "academic-organizational",
    ]);
    const campusGroup = EXPERIENCE_GROUPS.find(
      (g) => g.id === "academic-organizational"
    )!;
    expect(campusGroup.entries.map((e) => e.title)).toEqual([
      "Peer Mentoring",
      "Hosting",
      "Academic Project Collaboration",
    ]);
    for (const bsuEntry of campusGroup.entries) {
      expect(bsuEntry.stories?.length).toBeGreaterThanOrEqual(2);
    }

    const serialized = JSON.stringify({
      PROFILE,
      HERO_CONTENT,
      ABOUT_CONTENT,
      EDUCATION_CONTENT,
      SKILL_MARQUEE_ROWS,
      PROJECTS,
      CREDENTIALS,
      EXPERIENCE_GROUPS,
      CONTACT_CONTENT,
    });

    expect(serialized).not.toContain("[INSERT:");
    expect(serialized).not.toContain("[Certification Name]");
    expect(serialized).not.toContain("[Issuing Organization]");
    expect(serialized).not.toContain("portfolio.ts");
    expect(serialized).not.toContain('"#"');
    expect(serialized).not.toMatch(/0[1-8]\s*\/\//);
    expect(serialized).not.toMatch(/PROJECT 0[1-4]/);
  });
});
