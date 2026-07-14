import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { WordReveal, WordRevealBlock, WordRevealSequence } from "./WordReveal";
import { Button } from "../Button";

const meta: Meta<typeof WordReveal> = {
  title: "Components/WordReveal",
  component: WordReveal,
};
export default meta;

type Story = StoryObj<typeof WordReveal>;

const prose = {
  fontFamily: "var(--font-family-body)",
  color: "var(--color-text-primary)",
  maxWidth: 560,
} as const;

/**
 * One continuous sweep across a whole document — headings, paragraphs and
 * list items share a `WordRevealSequence` counter, so the emerald (lime in
 * dark) leading edge runs through the prose without restarting. List items
 * reveal as whole blocks (the bullet never precedes its text). Press Replay
 * to re-run. Respects prefers-reduced-motion.
 */
export const Document: Story = {
  render: () => {
    function Demo() {
      const [run, setRun] = useState(0);
      return (
        <main style={prose}>
          <div style={{ marginBottom: 24 }}>
            <Button variant="secondary" size="sm" onClick={() => setRun((r) => r + 1)}>
              Replay
            </Button>
          </div>
          <div key={run}>
            <WordRevealSequence>
              <h1 style={{ fontSize: "var(--font-size-lg)", fontWeight: "var(--font-weight-demibold)" }}>
                <WordReveal>About the role</WordReveal>
              </h1>
              <p>
                <WordReveal>
                  As an Engagement Manager you will drive future growth by leading
                  enterprise-level, strategic users through integration,
                  implementation and adoption stages.
                </WordReveal>
              </p>
              <ul>
                <WordRevealBlock as="li">
                  Lead complex implementation engagements, owning delivery from kickoff through go-live
                </WordRevealBlock>
                <WordRevealBlock as="li">
                  Develop and manage integrated project plans across every workstream
                </WordRevealBlock>
                <WordRevealBlock as="li">
                  Build trusted advisor relationships with executive sponsors
                </WordRevealBlock>
              </ul>
            </WordRevealSequence>
          </div>
        </main>
      );
    }
    return <Demo />;
  },
};

/** Standalone (no sequence) — a single line revealing at a custom pace. */
export const SingleLine: Story = {
  render: () => {
    function Demo() {
      const [run, setRun] = useState(0);
      return (
        <main style={prose}>
          <div style={{ marginBottom: 24 }}>
            <Button variant="secondary" size="sm" onClick={() => setRun((r) => r + 1)}>
              Replay
            </Button>
          </div>
          <p key={run}>
            <WordReveal stepMs={40}>
              Each word fades in from the brand colour and settles into place.
            </WordReveal>
          </p>
        </main>
      );
    }
    return <Demo />;
  },
};
