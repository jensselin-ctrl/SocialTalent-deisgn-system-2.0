import { type CSSProperties, type JSX } from "react";
import styles from "./JobDescriptionDoc.module.css";

/** One text block of the job description, in render order. */
type Seg = { tag: "h3" | "h4" | "p" | "li"; text: string };

/** The slice of a Job Post Block the doc needs (mirrors ToggleBlock). */
export interface JobDocBlock {
  id: string;
  label: string;
  on: boolean;
  guidelines?: string;
}

/**
 * Body copy per Job Post Block, keyed by the block's stable id (the editor
 * seeds ids from the six default labels). Section TITLES are not in here —
 * they come from the live block labels, so renaming a row in the panel
 * retitles the section in the post. Prose adapted from Figma 404:2687
 * (Engagement Manager / Stripe).
 */
const SECTION_CONTENT: Record<string, Seg[]> = {
  "About the company": [
    { tag: "h4", text: "About Stripe" },
    {
      tag: "p",
      text: "Stripe is a financial infrastructure platform for businesses. Millions of companies—from the world's largest enterprises to the most ambitious startups—use Stripe to accept payments, grow their revenue, and accelerate new business opportunities. Our mission is to increase the GDP of the internet, and we have a staggering amount of work ahead.",
    },
    { tag: "h4", text: "About the team" },
    {
      tag: "p",
      text: "Stripe Professional Services provides a rapid path to success and ongoing value for our users. Our Engagement Managers utilize Stripe's proven Implementation Methodology coupled with their project leadership expertise, to guide and enable users and partners to successfully integrate Stripe's solutions rapidly while delivering immediate impact and measurable value.",
    },
  ],
  "About the role": [
    {
      tag: "p",
      text: "As an Engagement Manager at Stripe, you will drive Stripe's future growth engine by leading enterprise-level, strategic users through our integration, implementation and adoption stages.",
    },
  ],
  Responsibilities: [
    {
      tag: "li",
      text: "Lead complex implementation engagements for Stripe's largest enterprise users, owning delivery from kickoff through go-live",
    },
    {
      tag: "li",
      text: "Develop and manage integrated project plans across user, partner and internal engineering workstreams",
    },
    { tag: "li", text: "Build trusted advisor relationships with executive sponsors and technical stakeholders" },
    { tag: "li", text: "Anticipate, surface and resolve blockers that put time-to-value at risk" },
  ],
  "Minimum requirements": [
    {
      tag: "li",
      text: "7+ years of experience in program management, technology consulting or professional services delivery",
    },
    {
      tag: "li",
      text: "A track record of leading enterprise SaaS or payments implementations with measurable outcomes",
    },
    { tag: "li", text: "Experience managing executive stakeholders across business and engineering organisations" },
  ],
  "Preferred qualifications": [
    { tag: "li", text: "Experience delivering payments, fintech or financial infrastructure projects" },
    { tag: "li", text: "PMP, PRINCE2 or an equivalent project-delivery certification" },
    { tag: "li", text: "Comfort operating with global, distributed teams across time zones" },
  ],
  "Legal, data privacy and compliance": [
    {
      tag: "p",
      text: "Stripe is an equal opportunity employer. We celebrate diversity and are committed to creating an inclusive environment for all employees, and we make hiring decisions without regard to race, colour, religion, gender, sexual orientation, age or disability.",
    },
    {
      tag: "p",
      text: "Personal data submitted with your application is processed in line with our candidate privacy policy and applicable data-protection law, is used solely for recruitment purposes, and is retained no longer than necessary.",
    },
  ],
};

/** Matches the editor's default panel so the doc renders standalone too. */
const DEFAULT_BLOCKS: JobDocBlock[] = [
  { id: "About the company", label: "About the company", on: true },
  { id: "About the role", label: "About the role", on: true },
  { id: "Responsibilities", label: "Responsibilities", on: true },
  { id: "Minimum requirements", label: "Minimum requirements", on: true },
  { id: "Preferred qualifications", label: "Preferred qualifications", on: false },
  { id: "Legal, data privacy and compliance", label: "Legal, data privacy and compliance", on: true },
];

/** Section body for custom fields added in the panel (no canned content). */
const customFieldSegs = (block: JobDocBlock): Seg[] => [
  {
    tag: "p",
    text: block.guidelines
      ? `Generated for every new requisition following your guidance: “${block.guidelines}”`
      : "This section is generated for each new requisition.",
  },
];

/**
 * Renders the job description as real prose (h3/h4/p/ul·li) and reveals it
 * word-by-word with the ThinkingAgent emerald→lime shimmer: each word fades in
 * starting from the brand colour and settling to the text colour, so the
 * leading edge reads as a shimmer sweeping through the text.
 *
 * The document MIRRORS the Job Post Blocks panel via `blocks`: sections render
 * in panel order, only blocks that are toggled ON appear, and each section's
 * h3 title is the block's (possibly renamed) label.
 *
 * Reveal is pure CSS (one animation-delay per word, set at mount) — the whole
 * document lays out once, so the JobDescriptionWindow's ScrollArea never
 * recomputes mid-reveal. Respects prefers-reduced-motion (everything visible).
 */
const wordCount = (text: string): number => text.split(/\s+/).filter(Boolean).length;

export function JobDescriptionDoc({ blocks = DEFAULT_BLOCKS }: { blocks?: JobDocBlock[] }) {
  // Build the document from the live panel state: on-blocks only, panel order,
  // titles from the labels.
  const doc: Seg[] = [];
  for (const block of blocks) {
    if (!block.on) continue;
    doc.push({ tag: "h3", text: block.label.trim() || "New section" });
    doc.push(...(SECTION_CONTENT[block.id] ?? customFieldSegs(block)));
  }

  let wordIndex = 0;

  // Prose (headings + paragraphs) reveal word-by-word.
  const renderWords = (text: string): JSX.Element[] =>
    text.split(/(\s+)/).map((token, k) => {
      if (token === "" || /^\s+$/.test(token)) {
        return <span key={k}>{token}</span>;
      }
      const i = wordIndex++;
      return (
        <span key={k} className={styles.word} style={{ "--i": i } as CSSProperties}>
          {token}
        </span>
      );
    });

  const out: JSX.Element[] = [];
  let i = 0;
  let key = 0;
  while (i < doc.length) {
    const seg = doc[i];
    if (seg.tag === "li") {
      // List items reveal as whole blocks so the bullet and its text appear
      // together (never an empty bullet before its text).
      const lis: JSX.Element[] = [];
      while (i < doc.length && doc[i].tag === "li") {
        const start = wordIndex;
        wordIndex += wordCount(doc[i].text);
        lis.push(
          <li key={key++} className={styles.block} style={{ "--i": start } as CSSProperties}>
            {doc[i].text}
          </li>,
        );
        i++;
      }
      out.push(<ul key={key++}>{lis}</ul>);
    } else {
      const Tag = seg.tag;
      out.push(<Tag key={key++}>{renderWords(seg.text)}</Tag>);
      i++;
    }
  }

  return <>{out}</>;
}
