import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ChatInput } from "./ChatInput";
import { UserMessage } from "../UserMessage/UserMessage";
import { ThinkingAgent } from "../ThinkingAgent/ThinkingAgent";

const DISCLAIMER = "Cara is AI and can make mistakes. Please double-check responses.";

const meta: Meta<typeof ChatInput> = {
  title: "Components/ChatInput",
  component: ChatInput,
  args: { placeholder: "Write a message..." },
  argTypes: {
    placeholder: { control: "text" },
    recording: { control: "boolean" },
    disclaimer: { control: "text" },
    disclaimerHref: { control: "text" },
    hideActions: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Chat composer (Figma node `330:1503`, plus the disclaimer wrapper `330:2097`). Auto-resizing textarea, " +
          "Add button on the left, state-driven right CTA: `Record` (ghost) when empty, `Send` (primary) once there's text, " +
          "or `TalkingIndicator` + `Stop` (secondary) when `recording`. Enter submits, Shift+Enter inserts a newline.",
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 644, padding: 16 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ChatInput>;

/** Empty composer — placeholder visible, ghost Record on the right. */
export const Default: Story = {};

/** Pre-filled with text — the Send (primary) button replaces Record. */
export const WithText: Story = {
  args: { defaultValue: "Let's build a hiring plan" },
};

/** Recording state — TalkingIndicator (lime pill with 4 ocean dots) + outlined Stop button. */
export const Recording: Story = {
  args: { defaultValue: "Let's build a hiring plan", recording: true },
};

/** With an attached file chip above the textarea (Figma Variant5, node `503:1414`). */
export const WithAttachment: Story = {
  args: {
    defaultValue: "Let's build a hiring plan",
    attachments: [
      { id: 1, fileName: "Company guidelines.docx", fileType: "Document", state: "loading", progress: 25 },
    ],
  },
};

/** Interactive — attach files persist above the input; click each X to remove. */
export const Attachments: Story = {
  decorators: [],
  render: () => {
    function Demo() {
      const [files, setFiles] = useState([
        { id: 1, fileName: "Company guidelines.docx", fileType: "Document", state: "ready" as const },
        { id: 2, fileName: "Q3 budget.xlsx", fileType: "Spreadsheet", state: "loading" as const, progress: 60 },
      ]);
      return (
        <div style={{ maxWidth: 644, padding: 16 }}>
          <ChatInput
            defaultValue="Let's build a hiring plan"
            attachments={files}
            onRemoveAttachment={(id) => setFiles((prev) => prev.filter((f) => f.id !== id))}
            onSend={() => {}}
          />
        </div>
      );
    }
    return <Demo />;
  },
};

/** With disclaimer link below the box (matches the Cara variant `330:2097`). */
export const WithDisclaimer: Story = {
  args: {
    disclaimer: DISCLAIMER,
    disclaimerHref: "https://support.anthropic.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on",
  },
};

/** Interactive playground — type, hit Enter (or click the arrow) to "send" into a fake thread above. */
export const Playground: Story = {
  argTypes: {
    placeholder: { table: { disable: true } },
    recording: { table: { disable: true } },
    disclaimer: { table: { disable: true } },
    disclaimerHref: { table: { disable: true } },
    hideActions: { table: { disable: true } },
  },
  decorators: [],
  render: () => {
    function Demo() {
      const [messages, setMessages] = useState<string[]>([]);
      const [working, setWorking] = useState(false);
      const [recording, setRecording] = useState(false);

      const onSend = (text: string) => {
        setMessages((prev) => [...prev, text]);
        setWorking(true);
        window.setTimeout(() => setWorking(false), 6500);
      };

      return (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 16,
            maxWidth: 644,
            padding: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              minHeight: 220,
              padding: 16,
              background: "var(--color-bg-default)",
              border: "1px solid var(--color-border-default)",
              borderRadius: "var(--radius-lg)",
            }}
          >
            {messages.length === 0 && !working && (
              <p
                style={{
                  margin: "auto",
                  color: "var(--color-text-secondary, #545452)",
                  fontFamily: "var(--font-family-body)",
                  fontSize: "var(--font-body-sm-size)",
                }}
              >
                Start a conversation below…
              </p>
            )}
            {messages.map((m, i) => (
              <UserMessage key={i}>{m}</UserMessage>
            ))}
            {working && (
              <ThinkingAgent
                tasks={[
                  "Searching candidate database...",
                  "Matching role requirements...",
                  "Ranking by fit score...",
                ]}
              />
            )}
          </div>
          <ChatInput
            onSend={onSend}
            recording={recording}
            onRecord={() => setRecording(true)}
            onStopRecord={() => setRecording(false)}
            disclaimer={DISCLAIMER}
            disclaimerHref="https://support.anthropic.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on"
          />
        </div>
      );
    }
    return <Demo />;
  },
};
