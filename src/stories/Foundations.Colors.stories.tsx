import type { Meta, StoryObj } from "@storybook/react-vite";
import { tokens } from "../tokens/tokens";

const meta: Meta = { title: "Foundations/Colors" };
export default meta;

type Story = StoryObj;

const Section: React.FC<{ title: string; caption?: string; children: React.ReactNode }> = ({
  title,
  caption,
  children,
}) => (
  <section style={{ marginBottom: 48 }}>
    <h2 style={{ font: "var(--font-h2-weight) var(--font-h2-size)/var(--font-h2-lh) var(--font-sans)", margin: 0 }}>
      {title}
    </h2>
    {caption && (
      <p
        style={{
          font: "var(--font-body-default-weight) var(--font-body-default-size)/var(--font-body-default-lh) var(--font-sans)",
          color: "var(--text-secondary)",
          marginTop: 4,
        }}
      >
        {caption}
      </p>
    )}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12, marginTop: 16 }}>
      {children}
    </div>
  </section>
);

const Swatch: React.FC<{ name: string; value: string }> = ({ name, value }) => (
  <div>
    <div
      style={{
        background: value,
        width: "100%",
        height: 150,
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--border-strong)",
      }}
    />
    <div
      style={{
        font: "var(--font-label-default-weight) var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)",
        color: "var(--text-primary)",
        marginTop: 8,
      }}
    >
      {name}
    </div>
    <div
      style={{
        font: "var(--font-body-xs-weight) var(--font-body-xs-size)/var(--font-body-xs-lh) var(--font-sans)",
        color: "var(--text-secondary)",
      }}
    >
      {value.toUpperCase()}
    </div>
  </div>
);

export const Primary: Story = {
  render: () => (
    <Section title="Primary" caption="Core brand colors">
      {Object.entries(tokens.color.primary).map(([name, value]) => (
        <Swatch key={name} name={name} value={value} />
      ))}
    </Section>
  ),
};

export const Complementary: Story = {
  render: () => (
    <Section title="Complementary — Greens" caption="Forest through Snow">
      {Object.entries(tokens.color.green).map(([name, value]) => (
        <Swatch key={name} name={name} value={value} />
      ))}
    </Section>
  ),
};

export const Neutrals: Story = {
  render: () => (
    <Section title="Neutrals — Black %" caption="Black at 100 / 75 / 50 / 25 / 10 / 5 / 2.5 %">
      {Object.entries(tokens.color.neutral).map(([name, value]) => (
        <Swatch key={name} name={name} value={value} />
      ))}
    </Section>
  ),
};

export const Status: Story = {
  render: () => (
    <Section title="Status" caption="Blue serves as both Link and Info. A lighter blue is used in dark mode for contrast.">
      {Object.entries(tokens.color.status).map(([name, value]) => (
        <Swatch key={name} name={name} value={value} />
      ))}
    </Section>
  ),
};

export const SemanticTokens: Story = {
  render: () => {
    const rows: Array<{ token: string; cssVar: string; usage: string }> = [
      { token: "bg/default", cssVar: "--bg-default", usage: "Page background" },
      { token: "bg/subtle", cssVar: "--bg-subtle", usage: "Recessed surfaces" },
      { token: "text/primary", cssVar: "--text-primary", usage: "Body copy + headings" },
      { token: "text/secondary", cssVar: "--text-secondary", usage: "Supporting copy" },
      { token: "text/tertiary", cssVar: "--text-tertiary", usage: "Lower-emphasis copy" },
      { token: "text/disabled", cssVar: "--text-disabled", usage: "Disabled state text" },
      { token: "text/brand", cssVar: "--text-brand", usage: "Inline brand emphasis" },
      { token: "text/link", cssVar: "--text-link", usage: "Hyperlinks" },
      { token: "surface/action", cssVar: "--surface-action", usage: "Primary action background" },
      { token: "surface/warning", cssVar: "--surface-warning", usage: "Warning background" },
      { token: "surface/danger", cssVar: "--surface-danger", usage: "Destructive background" },
      { token: "surface/info", cssVar: "--surface-info", usage: "Info background" },
      { token: "border/strong", cssVar: "--border-strong", usage: "High-contrast borders" },
      { token: "border/interactive", cssVar: "--border-interactive", usage: "Input borders" },
      { token: "border/focus", cssVar: "--border-focus", usage: "Focus ring" },
    ];
    return (
      <Section
        title="Semantic tokens"
        caption="Theme-aware — switch the Storybook theme toolbar to preview Dark."
      >
        <div style={{ gridColumn: "1 / -1" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", color: "var(--text-primary)" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-strong)" }}>
                <th style={{ padding: 8 }}>Swatch</th>
                <th style={{ padding: 8 }}>Token</th>
                <th style={{ padding: 8 }}>CSS var</th>
                <th style={{ padding: 8 }}>Usage</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.token} style={{ borderBottom: "1px solid var(--bg-subtle)" }}>
                  <td style={{ padding: 8 }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 32,
                        height: 32,
                        background: `var(${r.cssVar})`,
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border-strong)",
                      }}
                    />
                  </td>
                  <td style={{ padding: 8, fontWeight: 600 }}>{r.token}</td>
                  <td style={{ padding: 8, fontFamily: "ui-monospace, SF Mono, monospace", fontSize: 12 }}>
                    {r.cssVar}
                  </td>
                  <td style={{ padding: 8, color: "var(--text-secondary)" }}>{r.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    );
  },
};
