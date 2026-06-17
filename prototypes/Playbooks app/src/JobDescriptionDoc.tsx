import { type CSSProperties, type JSX } from "react";
import styles from "./JobDescriptionDoc.module.css";

/** One text block of the job description, in render order. */
type Seg = { tag: "h3" | "h4" | "p" | "li"; text: string };

/** Exact content from Figma 404:2687 (Engagement Manager / Stripe) — mirrors
 *  the JobDescriptionWindow "Default" story. */
const DOC: Seg[] = [
  { tag: "h3", text: "Who we are" },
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
  { tag: "h3", text: "What you'll do" },
  {
    tag: "p",
    text: "As an Engagement Manager at Stripe, you will drive Stripe's future growth engine by leading enterprise-level, strategic users through our integration, implementation and adoption stages.",
  },
  { tag: "p", text: "Responsibilities" },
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
  { tag: "h3", text: "Minimum requirements" },
  {
    tag: "li",
    text: "7+ years of experience in program management, technology consulting or professional services delivery",
  },
  {
    tag: "li",
    text: "A track record of leading enterprise SaaS or payments implementations with measurable outcomes",
  },
  { tag: "li", text: "Experience managing executive stakeholders across business and engineering organisations" },
];

/**
 * Renders the full Figma job description as real prose (h3/h4/p/ul·li) and
 * reveals it word-by-word with the ThinkingAgent emerald→lime shimmer: each
 * word fades in starting from the brand colour and settling to the text colour,
 * so the leading edge reads as a shimmer sweeping through the text.
 *
 * Reveal is pure CSS (one animation-delay per word, set at mount) — the whole
 * document lays out once, so the JobDescriptionWindow's ScrollArea never
 * recomputes mid-reveal. Respects prefers-reduced-motion (everything visible).
 */
const wordCount = (text: string): number => text.split(/\s+/).filter(Boolean).length;

export function JobDescriptionDoc() {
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
  while (i < DOC.length) {
    const seg = DOC[i];
    if (seg.tag === "li") {
      // List items reveal as whole blocks so the bullet and its text appear
      // together (never an empty bullet before its text).
      const lis: JSX.Element[] = [];
      while (i < DOC.length && DOC[i].tag === "li") {
        const start = wordIndex;
        wordIndex += wordCount(DOC[i].text);
        lis.push(
          <li key={key++} className={styles.block} style={{ "--i": start } as CSSProperties}>
            {DOC[i].text}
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
