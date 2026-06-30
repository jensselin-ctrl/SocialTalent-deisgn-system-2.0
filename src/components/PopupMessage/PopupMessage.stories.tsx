import type { Meta, StoryObj } from "@storybook/react-vite";
import { PopupMessage } from "./PopupMessage";

const meta: Meta<typeof PopupMessage> = {
  title: "Components/PopupMessage",
  component: PopupMessage,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof PopupMessage>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

/** Matches the Figma frame (590:2722): badge + "Success!" + message + close X. */
export const Default: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={headingStyle}>Popup message</h1>
      <PopupMessage onClose={() => {}}>
        Your changes have been saved successfully.
      </PopupMessage>
    </main>
  ),
};

export const WithoutClose: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={headingStyle}>Without a close button</h1>
      <PopupMessage>Your Playbook is now live.</PopupMessage>
    </main>
  ),
};

export const CustomCopy: Story = {
  render: () => (
    <main style={{ padding: 24 }}>
      <h1 style={headingStyle}>Custom title + message</h1>
      <PopupMessage title="Playbook deployed" onClose={() => {}}>
        Your Job Post Playbook is now live. New job requisitions will
        automatically generate market-ready posts.
      </PopupMessage>
    </main>
  ),
};
