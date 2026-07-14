import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Cascade } from "./Cascade";
import { Button } from "../Button";
import { LoginBlock } from "../LoginBlock";

const meta: Meta<typeof Cascade> = {
  title: "Components/Cascade",
  component: Cascade,
};
export default meta;

type Story = StoryObj<typeof Cascade>;

/**
 * Direct children drop in turn (default `:scope > *` selector, 60ms stagger,
 * 420ms smooth ease-out from −60px). Press Replay to remount and re-run.
 * Respects prefers-reduced-motion (everything appears in place).
 */
export const Basic: Story = {
  render: () => {
    function Demo() {
      const [run, setRun] = useState(0);
      const row = {
        padding: "12px 16px",
        borderRadius: "var(--radius-lg)",
        border: "0.5px solid var(--color-border-default)",
        background: "var(--color-bg-default)",
        color: "var(--color-text-primary)",
        fontFamily: "var(--font-family-body)",
      } as const;
      return (
        <main style={{ maxWidth: 420 }}>
          <div style={{ marginBottom: 24 }}>
            <Button variant="secondary" size="sm" onClick={() => setRun((r) => r + 1)}>
              Replay
            </Button>
          </div>
          <Cascade key={run} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={row}>First</div>
            <div style={row}>Second</div>
            <div style={row}>Third</div>
            <div style={row}>Fourth</div>
          </Cascade>
        </main>
      );
    }
    return <Demo />;
  },
};

/**
 * The login-page waterfall — a deeper `selector` reaches the leaves inside
 * `LoginBlock` (title, fields, buttons…), reproducing the login prototypes'
 * mount cascade exactly.
 */
export const LoginWaterfall: Story = {
  render: () => {
    function Demo() {
      const [run, setRun] = useState(0);
      return (
        <main style={{ padding: 24 }}>
          <div style={{ marginBottom: 24 }}>
            <Button variant="secondary" size="sm" onClick={() => setRun((r) => r + 1)}>
              Replay
            </Button>
          </div>
          <Cascade
            key={run}
            selector=":scope > * > h1, :scope > * > form > *, :scope > * > a, :scope > * > p, :scope > * > div > *, :scope > * > button"
          >
            <LoginBlock onSubmit={() => {}} />
          </Cascade>
        </main>
      );
    }
    return <Demo />;
  },
};
