import type { Meta, StoryObj } from "@storybook/react-vite";
import { UploadStatus } from "./UploadStatus";

const meta: Meta<typeof UploadStatus> = {
  title: "Components/UploadStatus",
  component: UploadStatus,
  args: { state: "loading", progress: 60 },
  argTypes: {
    state: { control: "radio", options: ["ready", "loading"] },
    progress: { control: { type: "range", min: 0, max: 100, step: 1 } },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof UploadStatus>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

const captionStyle = {
  font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
  color: "var(--color-text-secondary)",
} as const;

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>Upload status</h1>
      <UploadStatus {...args} />
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>States</h1>
      <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <UploadStatus state="loading" progress={60} />
          <span style={captionStyle}>loading</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <UploadStatus state="ready" />
          <span style={captionStyle}>ready</span>
        </div>
      </div>
    </main>
  ),
};

export const ProgressScale: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>Loading — ring fills with progress</h1>
      <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
        {[0, 25, 50, 75, 100].map((p) => (
          <div key={p} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <UploadStatus state="loading" progress={p} />
            <span style={captionStyle}>{p}%</span>
          </div>
        ))}
      </div>
    </main>
  ),
};
