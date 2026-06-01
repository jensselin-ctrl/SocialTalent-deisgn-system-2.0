import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TalkingIndicator } from "./TalkingIndicator";
import { Button } from "../Button/Button";

const meta: Meta<typeof TalkingIndicator> = {
  title: "Components/TalkingIndicator",
  component: TalkingIndicator,
  args: { talking: false, durationSec: 1 },
  argTypes: {
    talking: { control: "boolean" },
    durationSec: { control: { type: "number", min: 0.2, max: 2, step: 0.1 } },
  },
};
export default meta;

type Story = StoryObj<typeof TalkingIndicator>;

export const Idle: Story = {};

export const Talking: Story = {
  args: { talking: true, "aria-label": "Listening" },
};

export const Toggle: Story = {
  argTypes: {
    talking: { table: { disable: true } },
    durationSec: { table: { disable: true } },
  },
  render: () => {
    function Demo() {
      const [on, setOn] = useState(false);
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <TalkingIndicator talking={on} aria-label={on ? "Listening" : undefined} />
          <Button variant="secondary" size="sm" onClick={() => setOn((v) => !v)}>
            {on ? "Stop" : "Start"}
          </Button>
        </div>
      );
    }
    return <Demo />;
  },
};

/**
 * Frame-by-frame: pins each animation frame statically by setting the bar heights
 * via CSS variable overrides — exactly mirrors the 5 Figma states for comparison.
 */
export const FrameGallery: Story = {
  argTypes: {
    talking: { table: { disable: true } },
    durationSec: { table: { disable: true } },
  },
  render: () => {
    type Frame = { label: string; h: [number, number, number, number] };
    const frames: Frame[] = [
      { label: "Start",     h: [4, 4, 4, 4] },
      { label: "Talking 1", h: [6, 8, 12, 8] },
      { label: "Talking 2", h: [12, 6, 8, 6] },
      { label: "Talking 3", h: [6, 8, 6, 12] },
      { label: "Talking 4", h: [6, 12, 8, 6] },
    ];
    return (
      <div style={{ display: "flex", gap: 24, alignItems: "flex-end", flexWrap: "wrap" }}>
        {frames.map((f) => (
          <div key={f.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            {/* Render bars manually with fixed heights to mirror Figma frame */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: 34,
                padding: 8,
                boxSizing: "border-box",
                background: "var(--color-green-lime)",
                borderRadius: "var(--radius-lg)",
              }}
            >
              <div style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                {f.h.map((height, i) => (
                  <span
                    key={i}
                    style={{
                      width: 4,
                      height,
                      background: "var(--color-brand-ocean)",
                      borderRadius: "var(--radius-lg)",
                      display: "block",
                    }}
                  />
                ))}
              </div>
            </div>
            <div
              style={{
                fontFamily: "var(--font-family-body)",
                fontSize: 12,
                color: "var(--color-text-secondary)",
              }}
            >
              {f.label}
            </div>
          </div>
        ))}
      </div>
    );
  },
};
