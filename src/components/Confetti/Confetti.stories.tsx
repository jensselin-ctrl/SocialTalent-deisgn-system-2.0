import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Confetti } from "./Confetti";
import { Button } from "../Button";
import { PopupMessage } from "../PopupMessage";

const meta: Meta<typeof Confetti> = {
  title: "Components/Confetti",
  component: Confetti,
};
export default meta;

type Story = StoryObj<typeof Confetti>;

/**
 * One centre burst of brand-green pieces (palette read from the tokens at
 * runtime, so it stays on-brand in both modes) with gravity + flutter,
 * fading out over ~1.9s. Decorative and click-through; skipped entirely
 * under prefers-reduced-motion. Shown here behind the success PopupMessage,
 * exactly as the Playbooks deploy sequence composes them.
 */
export const DeployCelebration: Story = {
  render: () => {
    function Demo() {
      const [burst, setBurst] = useState(0);
      return (
        <main style={{ padding: 24, minHeight: 480 }}>
          <Button variant="primary" size="md" startIcon="deploy" onClick={() => setBurst((b) => b + 1)}>
            Deploy
          </Button>
          {burst > 0 && (
            <>
              <Confetti key={burst} />
              <div style={{ position: "fixed", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none", zIndex: 1100 }}>
                <div style={{ pointerEvents: "auto" }}>
                  <PopupMessage onClose={() => setBurst(0)}>
                    Your playbook is now live.
                  </PopupMessage>
                </div>
              </div>
            </>
          )}
        </main>
      );
    }
    return <Demo />;
  },
};
