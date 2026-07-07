import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { LogoLoop, LOGO_SIZES, type LogoLoopHandle } from "./LogoLoop";
import { Button } from "../Button/Button";

const meta: Meta<typeof LogoLoop> = {
  title: "Brand/LogoLoop",
  component: LogoLoop,
  args: { size: "4xl", loop: true, autoplay: true, speed: 0.75 },
  argTypes: {
    size: { control: "select", options: [...Object.keys(LOGO_SIZES), 24, 64, 200] },
    speed: { control: { type: "number", min: 0.25, max: 4, step: 0.25 } },
    loop: { control: "boolean" },
    autoplay: { control: "boolean" },
  },
};
export default meta;

type Story = StoryObj<typeof LogoLoop>;

export const Playground: Story = {};

export const Variants: Story = {
  argTypes: { size: { table: { disable: true } } },
  render: (args) => (
    <main style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <header>
        <h1
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: "var(--font-h2-size)",
            lineHeight: "var(--font-h2-lh)",
            fontWeight: 600,
            margin: 0,
            color: "var(--text-primary)",
          }}
        >
          Size scale
        </h1>
        <p
          style={{
            fontFamily: "var(--font-sans)",
            fontSize: "var(--font-body-default-size)",
            lineHeight: "var(--font-body-default-lh)",
            color: "var(--text-secondary)",
            margin: "4px 0 0",
          }}
        >
          Rule of 4 — every step is a multiple of 4 px, starting at 20.
        </p>
      </header>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: 24,
          alignItems: "end",
        }}
      >
        {/* Explicit key list — NOT Object.entries(LOGO_SIZES): Storybook's
            react-docgen plugin decorates the exported const with a
            __docgenInfo property (uppercase name reads as a component), and
            entries() would render that object as a child → crash. */}
        {(["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"] as const).map((name) => (
          <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <LogoLoop {...args} size={name} />
            <div
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: "var(--font-label-default-size)",
                lineHeight: "var(--font-label-default-lh)",
                fontWeight: 500,
                color: "var(--text-primary)",
              }}
            >
              {name}
            </div>
            <div
              style={{
                fontFamily: "var(--font-sans)",
                fontSize: 12,
                color: "var(--text-secondary)",
              }}
            >
              {LOGO_SIZES[name]}px
            </div>
          </div>
        ))}
      </div>
    </main>
  ),
};

export const OnBackgrounds: Story = {
  argTypes: { size: { table: { disable: true } } },
  render: (args) => (
    <div style={{ display: "flex", gap: 16 }}>
      {(
        [
          { bg: "var(--bg-default)",  label: "bg/default"  },
          { bg: "var(--bg-subtle)",   label: "bg/subtle"   },
          { bg: "var(--color-primary-ocean)", label: "Ocean (dark)" },
          { bg: "var(--color-primary-emerald)", label: "Emerald" },
        ] as const
      ).map(({ bg, label }) => (
        <div
          key={label}
          style={{
            background: bg,
            padding: 24,
            borderRadius: "var(--radius-lg)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            border: "1px solid var(--bg-subtle)",
          }}
        >
          <LogoLoop {...args} size={120} />
          <div
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: 12,
              color: bg.includes("ocean") || bg.includes("emerald") ? "#FFFFFF" : "var(--text-secondary)",
            }}
          >
            {label}
          </div>
        </div>
      ))}
    </div>
  ),
};

export const ImperativeControl: Story = {
  argTypes: {
    autoplay: { table: { disable: true } },
    loop: { table: { disable: true } },
    size: { table: { disable: true } },
    speed: { table: { disable: true } },
  },
  render: () => {
    function Demo() {
      const ref = useRef<LogoLoopHandle>(null);
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
          <LogoLoop ref={ref} size={160} autoplay={false} />
          <div style={{ display: "flex", gap: 8 }}>
            {/* eslint-disable-next-line storybook/context-in-play-function -- Lottie imperative play(), not a story play fn */}
            <Button variant="primary" size="sm" onClick={() => ref.current?.play()}>Play</Button>
            <Button variant="secondary" size="sm" onClick={() => ref.current?.pause()}>Pause</Button>
            <Button variant="ghost" size="sm" onClick={() => ref.current?.stop()}>Stop</Button>
            <Button variant="stop" size="sm" onClick={() => ref.current?.goToAndStop(0)}>Reset</Button>
          </div>
        </div>
      );
    }
    return <Demo />;
  },
};
