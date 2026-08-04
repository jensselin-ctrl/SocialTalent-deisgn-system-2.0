import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Pagination } from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Components/Pagination",
  component: Pagination,
  args: {
    count: 23,
    defaultPage: 1,
    siblingCount: 1,
  },
  argTypes: {
    count: { control: { type: "number", min: 0 } },
    defaultPage: { control: { type: "number", min: 1 } },
    siblingCount: { control: { type: "number", min: 0, max: 3 } },
    disabled: { control: "boolean" },
  },
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj<typeof Pagination>;

const h1: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};

const caption: React.CSSProperties = {
  font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
  color: "var(--color-text-secondary)",
  margin: 0,
};

/** The Figma frame: 23 pages, page 1 current. */
export const Default: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Pagination — 23 pages, page 1</h1>
      <Pagination {...args} />
    </main>
  ),
};

export const Playground: Story = {
  render: (args) => {
    const [page, setPage] = useState(args.defaultPage ?? 1);
    return (
      <main style={{ padding: 16 }}>
        <h1 style={h1}>Playground</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Pagination {...args} page={page} onChange={setPage} />
          <p style={caption}>
            Page {page} of {args.count}
          </p>
        </div>
      </main>
    );
  },
};

/** How the run reshapes as the current page moves through a 23-page range. */
export const RunShapes: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Run shapes — the window slides, the ends stay pinned</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[1, 2, 3, 4, 12, 20, 21, 23].map((page) => (
          <div key={page} style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Pagination {...args} page={page} aria-label={`Pagination, page ${page}`} />
            <p style={caption}>page {page}</p>
          </div>
        ))}
      </div>
    </main>
  ),
};

/** Short ranges never truncate; a one-page range disables both arrows. */
export const ShortRanges: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Short ranges</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[1, 2, 5, 7].map((count) => (
          <div key={count} style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Pagination count={count} defaultPage={1} aria-label={`Pagination, ${count} pages`} />
            <p style={caption}>
              {count} page{count === 1 ? "" : "s"}
            </p>
          </div>
        ))}
      </div>
    </main>
  ),
};

/** `siblingCount` widens or narrows the run around the current page. */
export const SiblingCount: Story = {
  render: () => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>siblingCount — 23 pages, page 12</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {[0, 1, 2, 3].map((siblingCount) => (
          <div key={siblingCount} style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Pagination
              count={23}
              page={12}
              siblingCount={siblingCount}
              aria-label={`Pagination, siblingCount ${siblingCount}`}
            />
            <p style={caption}>siblingCount={siblingCount}</p>
          </div>
        ))}
      </div>
    </main>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <main style={{ padding: 16 }}>
      <h1 style={h1}>Disabled</h1>
      <Pagination {...args} page={12} disabled />
    </main>
  ),
};
