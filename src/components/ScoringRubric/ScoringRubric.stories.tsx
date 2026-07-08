import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScoringRubric, type ScoringRubricItem } from "./ScoringRubric";

const meta: Meta<typeof ScoringRubric> = {
  title: "Components/ScoringRubric",
  component: ScoringRubric,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof ScoringRubric>;

const h1Style: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

/* Column descriptions as authored in Figma — the last two columns of a full
 * row are 100px wide (their copy runs longer). */
const DESCRIPTIONS = [
  "Candidate doesn’t have this criteria.",
  "No relevant example.",
  "Clear story + one metric.",
  "Clear story + two metrics.",
  "Detailed challenges + multiple metrics.",
  "End-to-end ownership with quantified impact.",
];
const WIDTHS = [88, 88, 88, 88, 100, 100];

/** The Figma "2-5" variant (`637:5399`): one row, scores 0–5 (the file uses
 *  the placeholder label "Absent" on every block). */
export const SingleRow: Story = {
  render: () => {
    const items: ScoringRubricItem[] = Array.from({ length: 6 }, (_, i) => ({
      score: i,
      label: "Absent",
      description: DESCRIPTIONS[i],
      width: WIDTHS[i],
    }));
    return (
      <main>
        <h1 style={h1Style}>ScoringRubric — single row (Figma "2-5")</h1>
        <ScoringRubric items={items} />
      </main>
    );
  },
};

/** The Figma "6-10" variant (`637:5398`): 11 scores wrap as 6 + 5, with the
 *  second row right-aligned under columns 2–6. */
export const ZeroToTen: Story = {
  render: () => {
    const labels = [
      "Absent",
      "Novice",
      "Aware",
      "Developing",
      "Capable",
      "Competent",
      "Skilled",
      "Strong",
      "Advanced",
      "Expert",
      "Outstanding",
    ];
    const items: ScoringRubricItem[] = labels.map((label, i) => {
      const col = i < 6 ? i : (i - 6 + 1) % 6; // wrapped row occupies columns 2–6
      return {
        score: i,
        label,
        description: DESCRIPTIONS[col],
        width: WIDTHS[col],
      };
    });
    return (
      <main>
        <h1 style={h1Style}>ScoringRubric — 0–10 (Figma "6-10")</h1>
        <ScoringRubric items={items} />
      </main>
    );
  },
};

/** Without a title — just the block grid. */
export const NoTitle: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>ScoringRubric — no title</h1>
      <ScoringRubric
        title={null}
        items={[
          { score: 1, label: "Poor", description: "Well below the bar." },
          { score: 2, label: "Fair", description: "Approaching the bar." },
          { score: 3, label: "Good", description: "Meets the bar." },
        ]}
      />
    </main>
  ),
};
