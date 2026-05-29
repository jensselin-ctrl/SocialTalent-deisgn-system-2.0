import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./Button";
import { iconNames } from "../../Icons/names.generated";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  args: {
    variant: "primary",
    size: "md",
    children: "Label",
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "stop"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    startIcon: { control: "select", options: [undefined, ...iconNames] as unknown as string[] },
    endIcon: { control: "select", options: [undefined, ...iconNames] as unknown as string[] },
    iconOnly: { control: "select", options: [undefined, ...iconNames] as unknown as string[] },
    round: { control: "boolean" },
    disabled: { control: "boolean" },
  },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Playground: Story = {};

/* ----------- All variants × sizes (default + icon configs) ----------- */

const variants: Array<"primary" | "secondary" | "ghost" | "stop"> = [
  "primary",
  "secondary",
  "ghost",
  "stop",
];
const sizes: Array<"sm" | "md" | "lg"> = ["sm", "md", "lg"];

const RowLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      fontFamily: "var(--font-sans)",
      fontSize: 12,
      color: "var(--text-secondary)",
      width: 100,
      flexShrink: 0,
    }}
  >
    {children}
  </div>
);

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 0" }}>
    <RowLabel>{label}</RowLabel>
    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>{children}</div>
  </div>
);

export const Matrix: Story = {
  args: { children: "Label" },
  argTypes: {
    variant: { table: { disable: true } },
    size: { table: { disable: true } },
    startIcon: { table: { disable: true } },
    endIcon: { table: { disable: true } },
    iconOnly: { table: { disable: true } },
    round: { table: { disable: true } },
    disabled: { table: { disable: true } },
  },
  render: () => (
    <main style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <h1
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--font-h2-size)",
          lineHeight: "var(--font-h2-lh)",
          fontWeight: 600,
          margin: 0,
          color: "var(--text-primary)",
        }}
      >
        Button matrix
      </h1>
      {variants.map((variant) => (
        <section key={variant}>
          <h2
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "var(--font-h3-size)",
              lineHeight: "var(--font-h3-lh)",
              fontWeight: 600,
              margin: 0,
              marginBottom: 8,
              color: "var(--text-primary)",
              textTransform: "capitalize",
            }}
          >
            {variant}
          </h2>
          {sizes.map((size) => (
            <Row key={size} label={size.toUpperCase()}>
              <Button variant={variant} size={size}>
                Label
              </Button>
              <Button variant={variant} size={size} endIcon="add">
                Label
              </Button>
              <Button variant={variant} size={size} startIcon="add">
                Label
              </Button>
              <Button variant={variant} size={size} iconOnly="add" aria-label="Add" />
              <Button variant={variant} size={size} iconOnly="add" round aria-label="Add" />
            </Row>
          ))}
        </section>
      ))}

      <section>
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
          Disabled (Sleep)
        </h2>
        {sizes.map((size) => (
          <Row key={size} label={size.toUpperCase()}>
            {variants.map((v) => (
              <Button key={v} variant={v} size={size} disabled>
                Label
              </Button>
            ))}
          </Row>
        ))}
      </section>
    </main>
  ),
};

export const Sizes: Story = {
  args: { children: "Label" },
  render: (args) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <Button {...args} size="sm" />
      <Button {...args} size="md" />
      <Button {...args} size="lg" />
    </div>
  ),
};

export const WithIcons: Story = {
  args: { children: "Label" },
  render: (args) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
      <Button {...args} startIcon="arrow-left">
        Back
      </Button>
      <Button {...args} endIcon="arrow-right">
        Continue
      </Button>
      <Button {...args} iconOnly="add" aria-label="Add" />
      <Button {...args} iconOnly="add" round aria-label="Add" />
    </div>
  ),
};

export const Disabled: Story = {
  args: { children: "Label", disabled: true },
  render: (args) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
      <Button {...args} variant="primary" />
      <Button {...args} variant="secondary" />
      <Button {...args} variant="ghost" />
      <Button {...args} variant="stop" />
    </div>
  ),
};
