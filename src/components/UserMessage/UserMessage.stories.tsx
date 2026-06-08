import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserMessage } from "./UserMessage";
import { ThinkingAgent } from "../ThinkingAgent/ThinkingAgent";

const LONG = "Interviewing training by John Vlastelica - Admin this is so long I don't think it would ever be a longer name for an learning Path";

const meta: Meta<typeof UserMessage> = {
  title: "Components/UserMessage",
  component: UserMessage,
  args: { size: "default", children: LONG },
  argTypes: {
    size: { control: { type: "inline-radio" }, options: ["default", "small"] },
    children: { control: "text" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "User-side message bubble for the chat surface. Light-green rounded bubble with `align-self: flex-end` so it right-aligns inside a flex-column thread container. " +
          "Mirrors Figma node `337:1030` (`Question blob chat`).",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof UserMessage>;

export const Default: Story = {};

export const Small: Story = {
  args: { size: "small" },
};

export const ShortMessage: Story = {
  args: { children: "Find me 3 candidates that match the new role brief." },
};

/** Side-by-side: both Figma variants for direct comparison. */
export const BothSizes: Story = {
  argTypes: { size: { table: { disable: true } }, children: { table: { disable: true } } },
  decorators: [],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 480 }}>
      <UserMessage size="default">{LONG}</UserMessage>
      <UserMessage size="small">{LONG}</UserMessage>
    </div>
  ),
};

/** Realistic chat thread: user message + ThinkingAgent indicator. */
export const InChatThread: Story = {
  argTypes: { size: { table: { disable: true } }, children: { table: { disable: true } } },
  decorators: [],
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
        maxWidth: 520,
      }}
    >
      <UserMessage>Find me 3 candidates that match the new role brief.</UserMessage>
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
