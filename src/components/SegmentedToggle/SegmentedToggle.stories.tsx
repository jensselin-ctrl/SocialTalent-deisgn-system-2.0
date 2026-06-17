import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SegmentedToggle } from "./SegmentedToggle";

const meta: Meta<typeof SegmentedToggle> = {
  title: "Components/SegmentedToggle",
  component: SegmentedToggle,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof SegmentedToggle>;

const CONTENT_OPTIONS = [
  { value: "all", label: "All" },
  { value: "mine", label: "My playbooks" },
];

/** Figma "Toggle of content" (532:2625) — both variants side by side. */
export const Variants: Story = {
  render: () => {
    const [a, setA] = useState("all");
    const [b, setB] = useState("mine");
    return (
      <main style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
        <h1
          style={{
            font: "var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)",
            margin: "0 0 8px",
          }}
        >
          Segmented toggle
        </h1>
        <SegmentedToggle
          aria-label="Filter content"
          options={CONTENT_OPTIONS}
          value={a}
          onChange={setA}
        />
        <SegmentedToggle
          aria-label="Filter content"
          options={CONTENT_OPTIONS}
          value={b}
          onChange={setB}
        />
      </main>
    );
  },
};

/** Uncontrolled — defaults to the first segment. */
export const Uncontrolled: Story = {
  render: () => (
    <main>
      <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Segmented toggle — uncontrolled
      </h1>
      <SegmentedToggle aria-label="Filter content" options={CONTENT_OPTIONS} />
    </main>
  ),
};

/** Three segments, hugging their content instead of the fixed 100px width. */
export const ThreeSegmentsHug: Story = {
  render: () => {
    const [v, setV] = useState("week");
    return (
      <main>
        <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          Segmented toggle — three segments
        </h1>
        <SegmentedToggle
          aria-label="Time range"
          segmentWidth={null}
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
          value={v}
          onChange={setV}
        />
      </main>
    );
  },
};
