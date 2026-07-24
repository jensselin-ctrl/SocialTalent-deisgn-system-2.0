import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ToggleOptionChat } from "./ToggleOptionChat";

const meta: Meta<typeof ToggleOptionChat> = {
  title: "Components/ToggleOptionChat",
  component: ToggleOptionChat,
  args: { label: "Legal, data privacy and compliance" },
  argTypes: {
    label: { control: "text" },
    checked: { control: "boolean" },
    disabled: { control: "boolean" },
    hideDragHandle: { control: "boolean" },
  },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 400, padding: 16 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ToggleOptionChat>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

export const Playground: Story = {
  render: (args) => (
    <main>
      <h1 style={headingStyle}>Toggle option (chat)</h1>
      <ToggleOptionChat {...args} defaultChecked={false} />
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h1 style={headingStyle}>States</h1>
      <ToggleOptionChat label="Legal, data privacy and compliance" defaultChecked={false} />
      <ToggleOptionChat label="Diversity, equity and inclusion" defaultChecked />
      <ToggleOptionChat label="No drag handle" defaultChecked hideDragHandle />
      <ToggleOptionChat label="Disabled option" disabled />
    </main>
  ),
};

/**
 * Edit action (Figma "Toggle option chat" `475:1131`, re-pulled 2026-07-15).
 * The title is static — the pencil is an action button that fires `onEdit`;
 * what "edit" means (open a panel, chat, …) is the consumer's call. The
 * inline-input states ("start typing" / "Typing") were removed from Figma.
 */
export const EditAction: Story = {
  render: () => {
    function Demo() {
      const [items, setItems] = useState([
        { id: "legal", label: "Legal, data privacy and compliance", on: true },
        { id: "dei", label: "Diversity, equity and inclusion", on: false },
      ]);
      const [lastEdited, setLastEdited] = useState<string | null>(null);
      return (
        <main style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={headingStyle}>Edit action</h1>
          {items.map((o) => (
            <ToggleOptionChat
              key={o.id}
              label={o.label}
              checked={o.on}
              onChange={(next) =>
                setItems((prev) => prev.map((p) => (p.id === o.id ? { ...p, on: next } : p)))
              }
              onEdit={() => setLastEdited(o.label)}
            />
          ))}
          <p role="status" style={{ font: "var(--font-body-xs-size)/var(--font-body-xs-lh) var(--font-sans)", color: "var(--color-text-secondary)", margin: 0 }}>
            {lastEdited ? `onEdit fired for: ${lastEdited}` : "Click a pencil to fire onEdit."}
          </p>
        </main>
      );
    }
    return <Demo />;
  },
};

/**
 * Removable rows (Figma `475:1131` `remove` variant, 2026-07-07). `onRemove`
 * renders the small X `RemoveButton` after the toggle; its tooltip and
 * accessible name read "Remove block" (override via `removeLabel`).
 */
export const Removable: Story = {
  render: () => {
    function Demo() {
      const [items, setItems] = useState([
        { id: "legal", label: "Legal, data privacy and compliance", on: true },
        { id: "dei", label: "Diversity, equity and inclusion", on: false },
        { id: "benefits", label: "Benefits and perks", on: true },
      ]);
      return (
        <main style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={headingStyle}>Removable rows</h1>
          {items.map((o) => (
            <ToggleOptionChat
              key={o.id}
              label={o.label}
              checked={o.on}
              onChange={(next) =>
                setItems((prev) => prev.map((p) => (p.id === o.id ? { ...p, on: next } : p)))
              }
              onEdit={() => {}}
              onRemove={() => setItems((prev) => prev.filter((p) => p.id !== o.id))}
            />
          ))}
        </main>
      );
    }
    return <Demo />;
  },
};

export const TimeIndicator: Story = {
  render: () => {
    function Demo() {
      const [minutes, setMinutes] = useState(45);
      return (
        <main style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={headingStyle}>Time indicator (Figma 475:1130 timeIndicator)</h1>
          <ToggleOptionChat
            label="Legal, data privacy and compliance"
            defaultChecked
            onEdit={() => {}}
            onRemove={() => {}}
            timeValue={minutes}
            onTimeChange={setMinutes}
            timeMin={5}
            timeMax={120}
          />
          <p style={{ font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)", margin: 0 }}>
            Current length: {minutes} min (arrows step by 5)
          </p>
        </main>
      );
    }
    return <Demo />;
  },
};

export const List: Story = {
  render: () => {
    function Demo() {
      const [opts, setOpts] = useState([
        { id: "legal", label: "Legal, data privacy and compliance", on: true },
        { id: "dei", label: "Diversity, equity and inclusion", on: false },
        { id: "tone", label: "Tone of voice", on: true },
      ]);
      return (
        <main style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={headingStyle}>A list of options</h1>
          {opts.map((o) => (
            <ToggleOptionChat
              key={o.id}
              label={o.label}
              checked={o.on}
              onChange={(next) =>
                setOpts((prev) => prev.map((p) => (p.id === o.id ? { ...p, on: next } : p)))
              }
            />
          ))}
        </main>
      );
    }
    return <Demo />;
  },
};
