import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "./Breadcrumb";

const meta: Meta<typeof Breadcrumb> = {
  title: "Components/Breadcrumb",
  component: Breadcrumb,
};
export default meta;

type Story = StoryObj<typeof Breadcrumb>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

/**
 * Both variants of the Figma "Bred crumb" set (`787:2721`): the 2-level trail
 * (`Property 1=2` — "Users / User detail") and the 3-level one (`Property 1=3`
 * — "Home / Users / User detail"). Crumbs + separators are `body/xs`
 * `text/tertiary`; the current page is `label/sm` `text/primary`; everything
 * `space/3` 8px apart. Static text, exactly as authored.
 */
export const BothLevels: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Breadcrumb</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
        {/* Two breadcrumb landmarks on one page need distinct accessible
            names (axe landmark-unique) — the aria-label prop is the knob. */}
        <Breadcrumb
          aria-label="Breadcrumb, two levels"
          items={[{ label: "Users" }, { label: "User detail" }]}
        />
        <Breadcrumb
          aria-label="Breadcrumb, three levels"
          items={[{ label: "Home" }, { label: "Users" }, { label: "User detail" }]}
        />
      </div>
    </main>
  ),
};

/**
 * Ancestor crumbs with `href` render as real links (hover / focus-visible
 * underline — code-side; Figma authors static text only). A crumb with
 * `onClick` and no `href` renders as a `<button>` — the router-navigation
 * case. The current page stays plain text.
 */
export const WithLinks: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Interactive crumbs</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "flex-start" }}>
        <Breadcrumb
          aria-label="Breadcrumb, link crumbs"
          items={[
            { label: "Home", href: "#home" },
            { label: "Users", href: "#users" },
            { label: "User detail" },
          ]}
        />
        <Breadcrumb
          aria-label="Breadcrumb, button crumbs"
          items={[
            { label: "Users", onClick: () => {} },
            { label: "User detail" },
          ]}
        />
      </div>
    </main>
  ),
};
