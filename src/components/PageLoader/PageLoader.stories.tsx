import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageLoader } from "./PageLoader";

const meta: Meta<typeof PageLoader> = {
  title: "Components/PageLoader",
  component: PageLoader,
  parameters: { layout: "fullscreen" },
  args: { label: "Loading", size: "lg" },
  argTypes: {
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"] },
    speed: { control: { type: "number", min: 0.25, max: 4, step: 0.25 } },
    overlay: { control: "boolean" },
  },
  decorators: [
    (Story) => (
      <main>
        <h1
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            padding: 0,
            margin: -1,
            overflow: "hidden",
            clip: "rect(0, 0, 0, 0)",
            whiteSpace: "nowrap",
            border: 0,
          }}
        >
          PageLoader
        </h1>
        <Story />
      </main>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof PageLoader>;

export const Default: Story = {};

export const WithStatusLine: Story = {
  render: (args) => (
    <PageLoader {...args}>
      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--font-body-sm-size)",
          lineHeight: "var(--font-body-sm-lh)",
          color: "var(--text-secondary)",
          margin: 0,
        }}
      >
        Setting up your workspace…
      </p>
    </PageLoader>
  ),
};

export const Overlay: Story = {
  args: { overlay: true },
  render: (args) => (
    <div style={{ padding: 24 }}>
      <p
        style={{
          fontFamily: "var(--font-sans)",
          fontSize: "var(--font-body-default-size)",
          lineHeight: "var(--font-body-default-lh)",
          color: "var(--text-primary)",
        }}
      >
        Page content underneath — the loader covers it as a fixed overlay.
      </p>
      <PageLoader {...args} />
    </div>
  ),
};
