import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FileUploadCard } from "./FileUploadCard";

const meta: Meta<typeof FileUploadCard> = {
  title: "Components/FileUploadCard",
  component: FileUploadCard,
  args: {
    fileName: "Company guidelines.docx",
    fileType: "Document",
    state: "loading",
    progress: 25,
  },
  argTypes: {
    state: { control: "radio", options: ["ready", "loading"] },
    progress: { control: { type: "range", min: 0, max: 100, step: 1 } },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof FileUploadCard>;

const headingStyle = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
} as const;

export const Playground: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={headingStyle}>Uploaded-file chip</h1>
      <FileUploadCard {...args} onRemove={() => {}} />
    </main>
  ),
};

export const States: Story = {
  render: () => (
    <main style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
      <h1 style={headingStyle}>States</h1>
      <FileUploadCard fileName="Company guidelines.docx" fileType="Document" state="loading" progress={25} onRemove={() => {}} />
      <FileUploadCard fileName="Company guidelines.docx" fileType="Document" state="loading" progress={70} onRemove={() => {}} />
      <FileUploadCard fileName="Company guidelines.docx" fileType="Document" state="ready" onRemove={() => {}} />
    </main>
  ),
};

export const Interactive: Story = {
  render: () => {
    const Demo = () => {
      const [files, setFiles] = useState([
        { id: 1, name: "Company guidelines.docx", type: "Document" },
        { id: 2, name: "Q3 budget.xlsx", type: "Spreadsheet" },
      ]);
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
          {files.map((f) => (
            <FileUploadCard
              key={f.id}
              fileName={f.name}
              fileType={f.type}
              state="ready"
              onRemove={() => setFiles((prev) => prev.filter((x) => x.id !== f.id))}
            />
          ))}
          {files.length === 0 && (
            <span style={{ font: "var(--font-body-sm-size) / var(--font-body-sm-lh) var(--font-sans)", color: "var(--color-text-secondary)" }}>
              All files removed.
            </span>
          )}
        </div>
      );
    };
    return (
      <main style={{ padding: 16 }}>
        <h1 style={headingStyle}>Interactive — click X to remove</h1>
        <Demo />
      </main>
    );
  },
};
