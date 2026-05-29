import type { Meta, StoryObj } from "@storybook/react-vite";
import { tokens } from "../tokens/tokens";

const meta: Meta = { title: "Foundations/Spacing" };
export default meta;

export const Scale: StoryObj = {
  render: () => (
    <section>
      <h2
        style={{
          font: "var(--font-h2-weight) var(--font-h2-size)/var(--font-h2-lh) var(--font-sans)",
          margin: 0,
        }}
      >
        Spacing Scale
      </h2>
      <p
        style={{
          font: "var(--font-body-default-weight) var(--font-body-default-size)/var(--font-body-default-lh) var(--font-sans)",
          color: "var(--text-secondary)",
          marginTop: 4,
        }}
      >
        4px base
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 24 }}>
        {Object.entries(tokens.space).map(([key, value]) => (
          <div key={key} style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 96,
                font: "var(--font-label-default-weight) var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)",
                color: "var(--text-primary)",
              }}
            >
              space/{key}
            </div>
            <div style={{ width: 64, color: "var(--text-secondary)", fontSize: 12 }}>{value}</div>
            <div
              style={{
                height: 12,
                width: value,
                background: "var(--color-primary-emerald)",
                borderRadius: "var(--radius-sm)",
              }}
            />
          </div>
        ))}
      </div>
    </section>
  ),
};
