import { type CSSProperties, type JSX } from "react";
import { ScoringRubric, type ScoringRubricItem } from "@design-system";
import styles from "./JobDescriptionDoc.module.css";

/**
 * The generated interview plan shown in the Interview Kit editor's preview
 * (Figma Agent 2.0 `547:5224`, content = the design system's
 * JobDescriptionWindow "Interview plan" variant `637:5377`): prose sections —
 * `<h3>` heading + `<p data-goal>` goal line + questions — with a
 * `ScoringRubric` legend under the sections that are scored.
 *
 * Reveals with the same pure-CSS word-by-word shimmer as `JobDescriptionDoc`
 * (shared `JobDescriptionDoc.module.css`); each rubric legend fades in as one
 * block at its place in the sequence. Respects prefers-reduced-motion.
 *
 * The rubric legend mirrors the Scoring rubric panel via `rubric` — renaming a
 * score or changing the number of options re-renders the legend. The prose is
 * fixed Figma content (any role/round shows the same plan — prototype).
 */
export function InterviewPlanDoc({ rubric }: { rubric: ScoringRubricItem[] }) {
  let wordIndex = 0;

  const words = (text: string): JSX.Element[] =>
    text.split(/(\s+)/).map((token, k) => {
      if (token === "" || /^\s+$/.test(token)) return <span key={k}>{token}</span>;
      const i = wordIndex++;
      return (
        <span key={k} className={styles.word} style={{ "--i": i } as CSSProperties}>
          {token}
        </span>
      );
    });

  // The legend appears as one block at its position in the reveal; advancing
  // the counter keeps the sections after it staggering in sequence.
  const legend = () => {
    const i = wordIndex;
    wordIndex += 24;
    return (
      <div className={styles.block} style={{ "--i": i } as CSSProperties}>
        {/* Overflow rows (scales past 5) start one column in — under "1". */}
        <ScoringRubric items={rubric} overflowAlign={1} />
      </div>
    );
  };

  const sectionStack: CSSProperties = { display: "flex", flexDirection: "column", gap: 48 };
  const section: CSSProperties = { display: "flex", flexDirection: "column", gap: 24 };

  return (
    <div style={sectionStack}>
      <div style={section}>
        <div>
          <h3>{words("Introduction")}</h3>
          <p data-goal>{words("(Goal: Establish a good first impression)")}</p>
          <p>
            {words(
              "Briefly share who you are, your role, and what to expect from the interview. Then invite the candidate to introduce themselves and talk a little about their background.",
            )}
          </p>
          <h3>{words("Experience & Skill Validation")}</h3>
          <p data-goal>
            {words("(Goal: Validate core HR and People Partnering experience relevant to the role)")}
          </p>
          <p>
            {words(
              "Can you walk me through your recent experience as an HR professional, particularly in handling employee relations or people partnering?",
            )}
          </p>
          <p>
            {words(
              "How have you applied your knowledge of Indian labour laws and HR policies in your current or previous roles?",
            )}
          </p>
          <p>
            {words(
              "Performance management and disciplinary processes are part of this role. Can you tell me about a time you supported or facilitated one of these processes?",
            )}
          </p>
          <p>
            {words(
              "In your experience, how have you used HR systems or digital platforms (such as HRIS, knowledge hubs, or case management tools) to resolve employee queries or improve processes?",
            )}
          </p>
        </div>
        {legend()}
      </div>
      <div style={section}>
        <div>
          <h3>{words("Motivation & Career")}</h3>
          <p data-goal>
            {words(
              "(Goal: Probe Unilever values - fairness, inclusion, integrity, innovation, and care for people.)",
            )}
          </p>
          <p>
            {words(
              "Can you walk me through your recent experience as an HR professional, particularly in handling employee relations or people partnering?",
            )}
          </p>
          <p>
            {words(
              "In your experience, how have you used HR systems or digital platforms (such as HRIS, knowledge hubs, or case management tools) to resolve employee queries or improve processes?",
            )}
          </p>
        </div>
        {legend()}
      </div>
      <div>
        <h3>{words("Practical & Logistics")}</h3>
        <p data-goal>{words("(Goal: Confirming essentials)")}</p>
        <p>{words("What are your current salary expectations?")}</p>
        <p>{words("What is your current notice period or availability?")}</p>
        <p>{words("Are you eligible to work in the Country/Region that this role is based in?")}</p>
        <p>{words("What prompted your interest in this role and our company?")}</p>
        <p>{words("Why are you leaving (or why did you leave) your current/most recent role?")}</p>
      </div>
      <div>
        <h3>{words("Close out")}</h3>
        <p data-goal>{words("(Goal: Give candidate clarity about what will happen next)")}</p>
        <p>{words("Do you have any questions for us regarding the role or our company?")}</p>
        <p>
          {words(
            "Our next step, if successful, will be a skills and achievements interview. We're aiming to complete this within the next week.",
          )}
        </p>
      </div>
    </div>
  );
}
