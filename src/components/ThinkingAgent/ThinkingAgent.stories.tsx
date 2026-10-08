import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { ThinkingAgent } from "./ThinkingAgent";

const meta: Meta<typeof ThinkingAgent> = {
  title: "Components/ThinkingAgent",
  component: ThinkingAgent,
  args: {
    orientation: "horizontal",
    label: "Thinking...",
    paused: false,
    shimmer: true,
    typewriterSpeedMs: 28,
    taskHoldMs: 1600,
    taskGapMs: 2500,
  },
  argTypes: {
    orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
    label: { control: "text" },
    paused: { control: "boolean" },
    shimmer: { control: "boolean" },
    typewriter: { control: "boolean" },
    typewriterSpeedMs: { control: { type: "number", min: 5, max: 120, step: 1 } },
    taskHoldMs: { control: { type: "number", min: 500, max: 5000, step: 100 } },
    taskGapMs: { control: { type: "number", min: 0, max: 3000, step: 100 } },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Inline indicator shown in the chat surface while the agent is performing a background task. " +
          "Animated `LogoLoop` (size `sm`, 24 px) + a `body/xs` label. The label can shimmer (gradient sweep) " +
          "and optionally typewriter-reveal. Pass `tasks` to cycle through several task strings — each is " +
          "written out, held briefly, cleared, then the next is written. " +
          "`orientation=\"vertical\"` stacks a 32 px logo above a centred label. " +
          "Mirrors Figma node `335:1021` (horizontal `335:1020`, vertical `1098:1908`).",
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof ThinkingAgent>;

/** Static label with the gradient shimmer running across it. */
export const Default: Story = {};

/** Vertical — 32 px logo stacked above a centred label (Figma `1098:1908`). */
export const Vertical: Story = {
  args: { orientation: "vertical" },
};

/** Both orientations side by side. */
export const Orientations: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 48, alignItems: "center" }}>
      <ThinkingAgent {...args} orientation="horizontal" />
      <ThinkingAgent {...args} orientation="vertical" />
    </div>
  ),
};

/** Vertical with cycling tasks — the label stays centred as each task types out. */
export const VerticalTaskCycle: Story = {
  args: {
    orientation: "vertical",
    tasks: [
      "Searching candidate database...",
      "Matching role requirements...",
      "Ranking by fit score...",
    ],
  },
};

/** Staged progress — `loopTasks={false}` plays the tasks once and parks on the last one. */
export const StagedTasks: Story = {
  args: {
    orientation: "vertical",
    loopTasks: false,
    tasks: ["Reading document...", "Preparing job post...", "Finishing up..."],
  },
};

export const CustomLabel: Story = {
  args: { label: "Searching the docs..." },
};

/** Shimmer + typewriter on a single static label (writes once, then stays). */
export const TypewriterOnce: Story = {
  args: { label: "Drafting a response...", typewriter: true },
};

/** Shimmer off — just the animated logo + plain label. */
export const NoShimmer: Story = {
  args: { shimmer: false },
};

/** Paused — logo, typewriter, cycle, and shimmer all freeze. */
export const Paused: Story = {
  args: { paused: true },
};

/**
 * Auto-cycling tasks: each is typed out with shimmer, held, faded, then the next is typed.
 * The exact behaviour requested for the chat surface — agent narrates each background step.
 */
export const TaskCycle: Story = {
  args: {
    tasks: [
      "Searching candidate database...",
      "Matching role requirements...",
      "Ranking by fit score...",
      "Drafting outreach copy...",
    ],
  },
  argTypes: {
    label: { table: { disable: true } },
    typewriter: { table: { disable: true } },
  },
};

/** Embedded in a faux chat thread to show how it slots in below the agent avatar. */
export const InChatThread: Story = {
  argTypes: {
    label: { table: { disable: true } },
    typewriter: { table: { disable: true } },
  },
  render: () => (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 16,
        background: "var(--color-bg-default)",
        border: "1px solid var(--color-border-default)",
        borderRadius: "var(--radius-lg)",
        maxWidth: 480,
      }}
    >
      <div
        style={{
          alignSelf: "flex-end",
          maxWidth: "75%",
          padding: "8px 12px",
          borderRadius: "var(--radius-lg)",
          background: "var(--surface-action)",
          color: "var(--color-text-on-action)",
          fontFamily: "var(--font-family-body)",
          fontSize: "var(--font-body-sm-size, 14px)",
          lineHeight: "var(--font-body-sm-lh, 20px)",
        }}
      >
        Find me 3 candidates that match the new role brief.
      </div>
      <ThinkingAgent
        tasks={[
          "Searching candidate database...",
          "Matching role requirements...",
          "Ranking by fit score...",
        ]}
      />
    </div>
  ),
};

/** Manually swap a single label every 2.5s — for the "controlled from outside" use case. */
export const RotatingLabels: Story = {
  argTypes: { label: { table: { disable: true } }, typewriter: { table: { disable: true } } },
  render: () => {
    function Demo() {
      const labels = [
        "Thinking...",
        "Searching the course library...",
        "Drafting a response...",
        "Pulling data from Salesforce...",
      ];
      const [i, setI] = useState(0);
      useEffect(() => {
        const id = setInterval(() => setI((n) => (n + 1) % labels.length), 2500);
        return () => clearInterval(id);
      }, [labels.length]);
      return <ThinkingAgent label={labels[i]} />;
    }
    return <Demo />;
  },
};
