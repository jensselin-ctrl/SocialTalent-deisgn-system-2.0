import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { UserMenuCard } from "./UserMenuCard";

const meta: Meta<typeof UserMenuCard> = {
  title: "Components/UserMenuCard",
  component: UserMenuCard,
  args: {
    name: "Jens Selin",
    email: "jens.selin@socialtalent.com",
    version: "v2.1.10",
    orgs: [
      { value: "org-1", label: "Jens’s Test Org 1" },
      { value: "org-2", label: "Jens’s Test Org 2" },
    ],
    selectedOrg: "org-1",
    darkMode: false,
  },
  argTypes: {
    userLabel: { control: "text" },
    orgsLabel: { control: "text" },
    name: { control: "text" },
    email: { control: "text" },
    initials: { control: "text" },
    darkModeLabel: { control: "text" },
    darkMode: { control: "boolean" },
    version: { control: "text" },
    signOutLabel: { control: "text" },
    selectedOrg: { control: "text" },
    onOrgSelect: { action: "org select" },
    onDarkModeChange: { action: "dark mode change" },
    onSignOut: { action: "sign out" },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Account popover card — a labelled User section (`UserTag`), a labelled Available-organisations " +
          "section (single-select menu-item rows; the selected row on `menu-item/bg-selected` with a check), a " +
          "Dark mode appearance row, and a bottom row with a version label + secondary sm Sign out `Button` " +
          "(`log-out` glyph). Mirrors Figma node `719:3109` (`User drop out`). " +
          "The 2026-07-27 re-pull added the appearance row (`748:2401`) — label + switch as a right-aligned " +
          "pair, 16px apart with 16px of right padding — as its own row below the orgs section, and via " +
          "Figma's `Frame 410` wrapper split the rhythm into 24px between the labelled sections and 40px " +
          "between the section group, this row and the bottom row (card = 300×358). " +
          "The appearance row renders only when `darkMode` or `onDarkModeChange` is set, so consumers that do " +
          "no theming get no dead switch. The card draws the switch but implements no theming — the consumer " +
          "writes its own `data-theme` in `onDarkModeChange`. " +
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

/**
 * The appearance row driving real state — the switch flips and the card
 * reports it back. Theming itself stays the consumer's job (here the story
 * just holds the value); the app writes `data-theme` on `<html>`.
 */
export const DarkModeRow: Story = {
  render: function DarkModeRowStory(args) {
    const [dark, setDark] = useState(false);
    return <UserMenuCard {...args} darkMode={dark} onDarkModeChange={setDark} />;
  },
};

/**
 * No `darkMode`/`onDarkModeChange` → no appearance row, no dead switch.
 * `onDarkModeChange` has to be nulled explicitly: the meta's `action` argType
 * injects a spy into every story, which would otherwise trip the row's
 * "either prop is set" rule and make this story prove the opposite.
 */
export const MinimalContent: Story = {
  args: {
    email: undefined,
    version: undefined,
    orgs: undefined,
    darkMode: undefined,
    onDarkModeChange: undefined,
  },
};

export const Playground: Story = {};
