import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserTag } from "./UserTag";

const meta: Meta<typeof UserTag> = {
  title: "Components/UserTag",
  component: UserTag,
  args: {
    name: "Jens Selin",
    email: "jens.selin@socialtalent.com",
  },
  argTypes: {
    name: { control: "text" },
    email: { control: "text" },
    initials: { control: "text" },
    variant: {
      control: "inline-radio",
      options: ["default", "plain"],
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Identity chip — `Initials` avatar + name + email, optionally on a `bg/subtle` rounded surface. " +
          "Mirrors the Figma `User tag` set `719:2386`: `default` (`719:2385`) carries the fill, " +
          "`plain` (`774:3042`) drops it and changes nothing else — padding, gap and radius are " +
          "identical, so the two swap without reflow. " +
          "Name is `label/default` (14/18 Medium), email `body/xs` (12/16 Regular), both `text/primary`. " +
          "Hugs its content; constrain width on the consumer to force wrapping.",
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof UserTag>;

export const Default: Story = {};

/**
 * `plain` (Figma "No back ground" `774:3042`) — the same tag with no fill, for
 * placement on a surface that already provides one. Padding, gap and radius are
 * unchanged, so it stays inset from its container rather than sitting flush.
 */
export const Plain: Story = {
  args: { variant: "plain" },
};

/**
 * Both variants, mirroring the Figma frame `719:2386` (20px apart, 208px wide).
 * Identical geometry — only the `bg/subtle` fill differs.
 */
export const Variants: Story = {
  render: (args) => (
    <main>
      <h1
        style={{
          fontFamily: "var(--font-family-body)",
          fontSize: "var(--font-size-lg)",
          fontWeight: "var(--font-weight-demibold)",
          color: "var(--color-text-primary)",
          marginBottom: 24,
        }}
      >
        UserTag variants
      </h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 208 }}>
        <UserTag {...args} variant="default" />
        <UserTag {...args} variant="plain" />
      </div>
    </main>
  ),
};

export const NameOnly: Story = {
  args: { email: undefined },
};

export const CustomInitials: Story = {
  args: {
    name: "Sarah Davies-Miller",
    email: "sarah.dm@socialtalent.com",
    initials: "SD",
  },
};

export const Playground: Story = {};
