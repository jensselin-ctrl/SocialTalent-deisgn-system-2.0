import type { Meta, StoryObj } from "@storybook/react-vite";
import { tokens } from "../tokens/tokens";

const meta: Meta = { title: "Foundations/Radius" };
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
        Radius Scale
      </h2>
      <p
        style={{
          font: "var(--font-body-default-weight) var(--font-body-default-size)/var(--font-body-default-lh) var(--font-sans)",
          color: "var(--text-secondary)",
          marginTop: 4,
        }}
      >
        Matches your 2px swatch convention
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 24 }}>
        {Object.entries(tokens.radius).map(([key, value]) => (
          <div key={key} style={{ textAlign: "center" }}>
            <div
              style={{
                width: 80,
                height: 80,
                background: "var(--color-primary-emerald)",
                borderRadius: value,
              }}
            />
            <div
              style={{
                font: "var(--font-label-default-weight) var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)",
                color: "var(--text-primary)",
                marginTop: 8,
              }}
            >
              radius/{key}
            </div>
            <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>{value === "9999px" ? "∞" : value}</div>
          </div>
        ))}
      </div>
    </section>
  ),
};
