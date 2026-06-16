import type { Meta, StoryObj } from "@storybook/react-vite";
import { OptionList, type OptionListSection } from "./OptionList";

const meta: Meta<typeof OptionList> = {
  title: "Components/OptionList",
  component: OptionList,
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof OptionList>;

const h1Style: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

const SECTIONS: OptionListSection[] = [
  {
    title: "Data is processed within SocialTalent's infrastructure",
    options: [
      { value: "st-openai", label: "SocialTalent Models powered by OpenAI", icon: "openai" },
      { value: "st-anthropic-1", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
      { value: "st-anthropic-2", label: "SocialTalent Models powered by Anthropic", icon: "anthropic" },
    ],
  },
  {
    title: "Your data stays in your environment and is processed there",
    options: [
      { value: "connect-openai", label: "Connect my OpenAI", icon: "openai" },
      { value: "connect-anthropic", label: "Connect my Anthropic", icon: "anthropic" },
    ],
  },
];

export const Sections: Story = {
  render: () => (
    <main style={{ width: 397 }}>
      <h1 style={h1Style}>OptionList — grouped (Figma 494:886)</h1>
      <OptionList aria-label="Model & data choice" sections={SECTIONS} defaultValue="st-openai" />
    </main>
  ),
};

export const Flat: Story = {
  render: () => (
    <main style={{ width: 280 }}>
      <h1 style={h1Style}>OptionList — flat</h1>
      <OptionList
        aria-label="Theme"
        defaultValue="system"
        options={[
          { value: "light", label: "Light", icon: "show" },
          { value: "dark", label: "Dark", icon: "hide" },
          { value: "system", label: "System default", icon: "platform" },
        ]}
      />
    </main>
  ),
};
