import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SearchBar } from "./SearchBar";

const meta: Meta<typeof SearchBar> = {
  title: "Components/SearchBar",
  component: SearchBar,
  args: { placeholder: "Search" },
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    clearable: { control: "boolean" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof SearchBar>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};
const h2: React.CSSProperties = {
  font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
  margin: "0 0 8px",
  color: "var(--color-text-secondary)",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>SearchBar — Playground</h1>
      <SearchBar {...args} />
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>States (Figma 431:1045)</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <section>
          <h2 style={h2}>start (empty, not focused)</h2>
          <SearchBar />
        </section>
        <section>
          <h2 style={h2}>Typing (has value)</h2>
          <SearchBar defaultValue="Typing" />
        </section>
        <section>
          <h2 style={h2}>Disabled</h2>
          <SearchBar disabled defaultValue="Typing" />
        </section>
        <section>
          <h2 style={h2}>Clearable disabled (no X button)</h2>
          <SearchBar clearable={false} defaultValue="Typing" />
        </section>
      </div>
    </main>
  ),
};

export const Controlled: Story = {
  render: () => {
    const [q, setQ] = useState("Typing");
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Controlled</h1>
        <SearchBar
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onClear={() => setQ("")}
        />
        <p style={{ marginTop: 16, font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)" }}>
          Value: <code>{JSON.stringify(q)}</code>
        </p>
      </main>
    );
  },
};
