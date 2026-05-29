import type { Meta, StoryObj } from "@storybook/react-vite";
import { tokens } from "../tokens/tokens";

type Tier = { fontSize: string; lineHeight: string; weight: number; _note?: string };

const meta: Meta = { title: "Foundations/Typography" };
export default meta;

const Group: React.FC<{
  title: string;
  group: Record<string, Tier>;
  prefix: string;
  sample: (key: string) => string;
}> = ({ title, group, prefix, sample }) => (
  <section style={{ marginBottom: 48 }}>
    <h2
      style={{
        fontFamily: "var(--font-sans)",
        fontSize: "var(--font-h3-size)",
        lineHeight: "var(--font-h3-lh)",
        fontWeight: 600,
        margin: 0,
        marginBottom: 8,
        color: "var(--text-primary)",
      }}
    >
      {title}
    </h2>
    <table
      style={{
        width: "100%",
        borderCollapse: "separate",
        borderSpacing: "0 12px",
        tableLayout: "fixed",
      }}
    >
      <colgroup>
        <col style={{ width: 200 }} />
        <col />
      </colgroup>
      <tbody>
        {Object.entries(group).map(([key, def]) => (
          <tr key={key}>
            <th
              scope="row"
              style={{
                verticalAlign: "top",
                textAlign: "left",
                paddingRight: 24,
                fontWeight: "normal",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-sans)",
                  fontSize: "var(--font-label-default-size)",
                  lineHeight: "var(--font-label-default-lh)",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                }}
              >
                {prefix}/{key}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-sans)",
                  color: "var(--text-secondary)",
                  fontSize: 12,
                  marginTop: 4,
                }}
              >
                {def.fontSize.replace("px", "")}/{def.lineHeight.replace("px", "")} · weight {def.weight}
              </div>
              {def._note && (
                <div
                  style={{
                    fontFamily: "var(--font-sans)",
                    color: "var(--text-tertiary)",
                    fontSize: 11,
                    marginTop: 4,
                    fontStyle: "italic",
                  }}
                >
                  {def._note}
                </div>
              )}
            </th>
            <td
              style={{
                verticalAlign: "top",
                fontFamily: "var(--font-sans)",
                fontSize: def.fontSize,
                lineHeight: def.lineHeight,
                fontWeight: def.weight,
                color: "var(--text-primary)",
              }}
            >
              {sample(key)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </section>
);

export const All: StoryObj = {
  render: () => (
    <main style={{ color: "var(--text-primary)", backgroundColor: "var(--bg-default)" }}>
      <header style={{ marginBottom: 32, backgroundColor: "var(--bg-default)" }}>
        <h1
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: "var(--font-h2-size)",
            lineHeight: "var(--font-h2-lh)",
            fontWeight: 600,
            margin: 0,
            color: "var(--text-primary)",
            backgroundColor: "var(--bg-default)",
          }}
        >
          Typography
        </h1>
        <p
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: "var(--font-body-default-size)",
            lineHeight: "var(--font-body-default-lh)",
            color: "var(--text-secondary)",
            margin: "4px 0 0",
          }}
        >
          Primary: TT Hoves Pro
        </p>
      </header>

      <Group
        title="Display"
        group={tokens.font.size.display as Record<string, Tier>}
        prefix="display"
        sample={(k) => `Display ${k === "lg" ? "large" : k === "md" ? "medium" : "small"}`}
      />
      <Group
        title="Headings"
        group={tokens.font.size.heading as Record<string, Tier>}
        prefix="heading"
        sample={() => "The quick brown fox jumps over the lazy dog"}
      />
      <Group
        title="Body"
        group={tokens.font.size.body as Record<string, Tier>}
        prefix="body"
        sample={(k) =>
          ({
            lg: "Lead paragraph — the quick brown fox jumps over the lazy dog",
            default: "Default body — the quick brown fox jumps over the lazy dog",
            sm: "Small body — the quick brown fox jumps over the lazy dog",
            xs: "Caption / metadata — the quick brown fox jumps over the lazy dog",
          })[k] || ""
        }
      />
      <Group
        title="Accent"
        group={tokens.font.size.accent as Record<string, Tier>}
        prefix="accent"
        sample={(k) => (k === "default" ? "Accent text — emphasized inline" : "Accent small — secondary emphasis")}
      />
      <Group
        title="Label"
        group={tokens.font.size.label as Record<string, Tier>}
        prefix="label"
        sample={(k) =>
          ({
            default: "FORM LABEL",
            sm: "SMALL LABEL / TAG",
            xs: "SMALL LABEL / TAG",
            strong: "STRONG ACCENT",
          })[k] || ""
        }
      />
    </main>
  ),
};
