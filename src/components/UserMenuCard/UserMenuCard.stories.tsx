import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserMenuCard } from "./UserMenuCard";

const meta: Meta<typeof UserMenuCard> = {
  title: "Components/UserMenuCard",
  component: UserMenuCard,
  args: {
    title: "SocialTalent internal",
    subtitle: "Jens’s Test Org",
    name: "Jens Selin",
    email: "jens.selin@socialtalent.com",
    version: "v2.1.10",
  },
  argTypes: {
    title: { control: "text" },
    subtitle: { control: "text" },
    name: { control: "text" },
    email: { control: "text" },
    initials: { control: "text" },
    version: { control: "text" },
    signOutLabel: { control: "text" },
    onSignOut: { action: "sign out" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Account popover card — workspace title + org line, the signed-in user as a full-width `UserTag`, " +
          "and a bottom row with a version label + secondary Sign out `Button` (`log-out` glyph). " +
          "Mirrors Figma node `719:3109` (`User drop out`, single Default variant). " +
          "The card only draws itself; anchoring and open/close are the consumer's job.",
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof UserMenuCard>;

export const Default: Story = {};

export const NoVersion: Story = {
  args: { version: undefined },
};

export const MinimalContent: Story = {
  args: {
    subtitle: undefined,
    email: undefined,
    version: undefined,
  },
};

/** The heading block replaced by consumer content — e.g. an org switcher. */
export const CustomHeading: Story = {
  args: {
    headingSlot: (
      <div style={{ display: "flex", flexDirection: "column", gap: 4, width: "100%" }}>
        <button type="button" style={{ all: "unset", cursor: "pointer" }}>
          SocialTalent internal
        </button>
        <button type="button" style={{ all: "unset", cursor: "pointer", color: "var(--color-text-brand)" }}>
          Jens’s Test Org
        </button>
      </div>
    ),
  },
};

export const Playground: Story = {};
