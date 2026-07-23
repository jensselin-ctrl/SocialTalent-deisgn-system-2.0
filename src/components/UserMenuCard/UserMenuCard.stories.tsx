import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserMenuCard } from "./UserMenuCard";

const meta: Meta<typeof UserMenuCard> = {
  title: "Components/UserMenuCard",
  component: UserMenuCard,
  args: {
    title: "SocialTalent internal",
    name: "Jens Selin",
    email: "jens.selin@socialtalent.com",
    version: "v2.1.10",
    orgs: [
      { value: "org-1", label: "Jens’s Test Org 1" },
      { value: "org-2", label: "Jens’s Test Org 2" },
    ],
    selectedOrg: "org-1",
  },
  argTypes: {
    title: { control: "text" },
    name: { control: "text" },
    email: { control: "text" },
    initials: { control: "text" },
    version: { control: "text" },
    signOutLabel: { control: "text" },
    selectedOrg: { control: "text" },
    onOrgSelect: { action: "org select" },
    onSignOut: { action: "sign out" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Account popover card — workspace title, the signed-in user as a full-width `UserTag`, " +
          "org rows as single-select menu items (the selected row on `menu-item/bg-selected` with a check), " +
          "and a bottom row with a version label + secondary sm Sign out `Button` (`log-out` glyph). " +
          "Mirrors Figma node `719:3109` (`User drop out`, re-pulled 2026-07-23). " +
          "The card only draws itself; anchoring and open/close are the consumer's job.",
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof UserMenuCard>;

export const Default: Story = {};

export const SingleOrg: Story = {
  args: {
    orgs: [{ value: "org-1", label: "Jens’s Test Org 1" }],
  },
};

export const NoVersion: Story = {
  args: { version: undefined },
};

export const MinimalContent: Story = {
  args: {
    email: undefined,
    version: undefined,
    orgs: undefined,
  },
};

export const Playground: Story = {};
