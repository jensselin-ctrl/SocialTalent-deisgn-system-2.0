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
  },
  parameters: {
    docs: {
      description: {
        component:
          "Identity chip — `Initials` avatar + name + email on a `bg/subtle` rounded surface. " +
          "Mirrors Figma node `719:2385` (`User tag`, single Default variant). " +
          "Name is `label/default` (14/18 Medium), email `body/xs` (12/16 Regular), both `text/primary`. " +
          "Hugs its content; constrain width on the consumer to force wrapping.",
      },
    },
  },
};
export default meta;

type Story = StoryObj<typeof UserTag>;

export const Default: Story = {};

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
