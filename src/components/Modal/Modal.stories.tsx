import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Modal } from "./Modal";
import { PreviewHeader } from "../PreviewHeader";
import { Button } from "../Button";
import { GeneratedSection } from "../GeneratedSection";
import { ChatInput } from "../ChatInput";

const meta: Meta<typeof Modal> = {
  title: "Components/Modal",
  component: Modal,
  parameters: { layout: "fullscreen" },
};
export default meta;

type Story = StoryObj<typeof Modal>;

/** Figma "Company guidelines popup" (550:2277) — PreviewHeader (Approve + close)
 *  over a scrollable GeneratedSection body, with a ChatInput footer. */
export const CompanyGuidelinesPopup: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <main style={{ padding: 24, minHeight: 400 }}>
        <h1 style={{ font: "var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)", margin: "0 0 16px" }}>
          Company guidelines popup
        </h1>
        <Button variant="primary" size="md" onClick={() => setOpen(true)}>
          Open popup
        </Button>

        <Modal
          open={open}
          onClose={() => setOpen(false)}
          aria-label="Preview of your company guidelines"
          contentWidth={642}
          header={
            <PreviewHeader
              title="Preview of your company guidelines"
              onClose={() => setOpen(false)}
              action={
                <Button variant="primary" size="md" startIcon="check">
                  Approve
                </Button>
              }
            />
          }
          footer={
            <ChatInput hideRecord placeholder="Feel free to suggest any changes…." tooltips={{ add: "Add files" }} />
          }
        >
          <GeneratedSection state="generating" generatingLabel="Generating rules for about the role…" />
        </Modal>
      </main>
    );
  },
};

/** Once generated — the body shows resolved content sections. */
export const WithContent: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <main style={{ padding: 24, minHeight: 400 }}>
        <h1 style={{ font: "var(--font-label-default-size)/var(--font-label-default-lh) var(--font-sans)", margin: "0 0 16px" }}>
          Company guidelines popup — content
        </h1>
        <Button variant="primary" size="md" onClick={() => setOpen(true)}>
          Open popup
        </Button>

        <Modal
          open={open}
          onClose={() => setOpen(false)}
          aria-label="Preview of your company guidelines"
          contentWidth={642}
          header={
            <PreviewHeader
              title="Preview of your company guidelines"
              onClose={() => setOpen(false)}
              action={
                <Button variant="primary" size="md" startIcon="check">
                  Approve
                </Button>
              }
            />
          }
          footer={<ChatInput hideRecord placeholder="Feel free to suggest any changes…." tooltips={{ add: "Add files" }} />}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <GeneratedSection title="About the Role">
              Describe how this role contributes to the company&apos;s mission. Highlight the
              business problem being solved and the impact on users.
            </GeneratedSection>
            <GeneratedSection title="Responsibilities">
              Outline the core responsibilities and day-to-day work. Be specific about ownership,
              collaboration, and the outcomes this role is accountable for.
            </GeneratedSection>
          </div>
        </Modal>
      </main>
    );
  },
};
