import type { Meta, StoryObj } from "@storybook/react-vite";
import { IdNumber } from "./IdNumber";

const meta: Meta<typeof IdNumber> = {
  title: "Components/IdNumber",
  component: IdNumber,
};
export default meta;

type Story = StoryObj<typeof IdNumber>;

const h1Style = {
  fontFamily: "var(--font-family-body)",
  fontSize: "var(--font-size-lg)",
  fontWeight: "var(--font-weight-demibold)",
  color: "var(--color-text-primary)",
  marginBottom: 24,
} as const;

/**
 * The Figma "Id number component" (`810:3128`) as authored: the example UUID
 * in `label/sm` `text/secondary` + the 30×24 ghost copy CTA, 8px apart.
 * Clicking copies the value and flips the tooltip to "Copied" for 1.6s —
 * behaviour the single static Figma variant leaves to code.
 */
export const Default: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Id number</h1>
      <IdNumber value="901bbedc-f10e-4e22-a971-8dcba66332e0" />
    </main>
  ),
};

/**
 * `copyLabel` names the button (tooltip + accessible name); `copiedLabel`
 * is the transient post-copy tooltip. `onCopy` receives the copied value.
 */
export const CustomLabels: Story = {
  render: () => (
    <main>
      <h1 style={h1Style}>Custom labels</h1>
      <IdNumber
        value="ST-2026-000481"
        copyLabel="Copy reference number"
        copiedLabel="Reference copied"
      />
    </main>
  ),
};
