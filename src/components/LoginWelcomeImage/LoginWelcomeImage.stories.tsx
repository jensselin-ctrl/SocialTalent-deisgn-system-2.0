import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoginWelcomeImage } from "./LoginWelcomeImage";

const meta: Meta<typeof LoginWelcomeImage> = {
  title: "Components/LoginWelcomeImage",
  component: LoginWelcomeImage,
  argTypes: {
    headline: { control: "text" },
    effect: { control: "inline-radio", options: ["none", "ripple"] },
    typewriter: { control: "boolean" },
    typewriterStarted: { control: "boolean" },
    typewriterSpeedMs: { control: { type: "number", min: 5, step: 1 } },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof LoginWelcomeImage>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>LoginWelcomeImage — Playground</h1>
      <LoginWelcomeImage {...args} />
    </main>
  ),
};

export const CustomHeadline: Story = {
  args: { headline: "Train your team. Hire the best." },
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Custom headline</h1>
      <LoginWelcomeImage {...args} />
    </main>
  ),
};

/** Figma `Property 1=animated` (905:224) — the "Water ripple" effect. A
 *  diagonal sweep plays once on load; hover the photo for pointer ripples.
 *  Remount the story (or toggle `effect`) to replay the sweep. */
export const Animated: Story = {
  args: { effect: "ripple" },
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Animated — water ripple</h1>
      <LoginWelcomeImage {...args} />
    </main>
  ),
};

/** Headline types out on mount (code-side motion). Toggle `typewriterStarted`
 *  off and on to see the gated start a page uses after its entrance. */
export const Typewriter: Story = {
  args: { effect: "ripple", typewriter: true },
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Typewriter headline</h1>
      <LoginWelcomeImage {...args} />
    </main>
  ),
};
