import type { Meta, StoryObj } from "@storybook/react-vite";
import { RubricBlock } from "./RubricBlock";

const meta: Meta<typeof RubricBlock> = {
  title: "Components/RubricBlock",
  component: RubricBlock,
  args: {
    score: 10,
    label: "Absent",
    description: "Candidate doesn’t have this criteria.",
  },
  argTypes: {
    score: { control: "text" },
    label: { control: "text" },
    description: { control: "text" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof RubricBlock>;

const h1Style: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

/** The Figma default (637:5158): score 10 "Absent" at the instance's 88px width. */
export const Default: Story = {
  render: (args) => (
    <main>
      <h1 style={h1Style}>RubricBlock — Default (Figma 637:5158)</h1>
      <RubricBlock {...args} style={{ width: 88 }} />
    </main>
  ),
};

/** A rubric scale — the fixed 14px value column keeps single- and
 *  double-digit score names aligned. */
export const Scale: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>RubricBlock — scale</h1>
      <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
        {[
          { score: 0, label: "Non existing", description: "No evidence of this criteria at all." },
          { score: 1, label: "Poor", description: "Well below the bar for this criteria." },
          { score: 3, label: "Good", description: "Meets the bar for this criteria." },
          { score: 5, label: "Excellent", description: "Far exceeds the bar for this criteria." },
          { score: 10, label: "Absent", description: "Candidate doesn’t have this criteria." },
        ].map((s) => (
          <RubricBlock key={s.score} {...s} style={{ width: 88 }} />
        ))}
      </div>
    </main>
  ),
};

/** Without a description, only the score line renders. */
export const ScoreOnly: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>RubricBlock — score line only</h1>
      <RubricBlock score={4} label="Great" />
    </main>
  ),
};
