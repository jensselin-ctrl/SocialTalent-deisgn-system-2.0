import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Dropdown, type DropdownOption } from "./Dropdown";

const SKILLS: DropdownOption[] = [
  { value: "react", label: "React" },
  { value: "typescript", label: "TypeScript" },
  { value: "css", label: "CSS" },
  { value: "node", label: "Node.js" },
  { value: "design", label: "Design" },
  { value: "figma", label: "Figma" },
];

const MANY: DropdownOption[] = Array.from({ length: 20 }, (_, i) => ({
  value: `opt-${i}`,
  label: `Option ${i + 1}`,
}));

const meta: Meta<typeof Dropdown> = {
  title: "Components/Dropdown",
  component: Dropdown,
  args: {
    label: "Skills",
    options: SKILLS,
    width: 160,
    maxVisibleItems: 8,
    selection: "single",
  },
  argTypes: {
    label: { control: "text" },
    selection: { control: "inline-radio", options: ["single", "multi"] },
    width: { control: "number" },
    maxVisibleItems: { control: "number" },
    disabled: { control: "boolean" },
    defaultOpen: { control: "boolean" },
  },
  parameters: {
    layout: "padded",
  },
};
export default meta;

type Story = StoryObj<typeof Dropdown>;

const h1Style: React.CSSProperties = {
  font: "var(--font-label-default-size) / var(--font-label-default-lh) var(--font-sans)",
  margin: "0 0 16px",
};
const h2Style: React.CSSProperties = {
  font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)",
  margin: "0 0 8px",
  color: "var(--color-text-secondary)",
};

export const Playground: Story = {
  render: (args) => (
    <main style={{ minHeight: 360, padding: 16 }}>
      <h1 style={h1Style}>Dropdown — Playground</h1>
      <Dropdown {...args} />
    </main>
  ),
};

/* ---------- Single-select stories (Figma 215:243 + 215:161) ---------- */

export const SingleSelect: Story = {
  render: () => (
    <main style={{ minHeight: 360, padding: 16 }}>
      <h1 style={h1Style}>Single-select (Figma 215:243)</h1>
      <Dropdown label="Skills" options={SKILLS} selection="single" defaultOpen />
    </main>
  ),
};

export const SingleSelectStates: Story = {
  render: () => {
    const [withSelection, setWithSelection] = useState<string[]>(["typescript"]);
    return (
      <main style={{ minHeight: 360, padding: 16 }}>
        <h1 style={h1Style}>Single-select states</h1>
        <div style={{ display: "flex", gap: 32, alignItems: "flex-start", flexWrap: "wrap" }}>
          <section>
            <h2 style={h2Style}>Closed, no selection</h2>
            <Dropdown label="Skills" options={SKILLS} selection="single" />
          </section>
          <section>
            <h2 style={h2Style}>Closed, picked "TypeScript"</h2>
            <Dropdown
              label="Skills"
              options={SKILLS}
              selection="single"
              value={withSelection}
              onChange={setWithSelection}
            />
          </section>
          <section>
            <h2 style={h2Style}>Open with TypeScript selected</h2>
            <Dropdown
              label="Skills"
              options={SKILLS}
              selection="single"
              defaultValue={["typescript"]}
              defaultOpen
            />
          </section>
        </div>
      </main>
    );
  },
};

export const SingleSelectScrolling: Story = {
  render: () => (
    <main style={{ minHeight: 420, padding: 16 }}>
      <h1 style={h1Style}>Single-select scrolling (Figma 215:243 "More than 8")</h1>
      <Dropdown label="Skills" options={MANY} selection="single" defaultOpen />
    </main>
  ),
};

/* ---------- Multi-select stories (Figma 254:708) ---------- */

export const FilterStates: Story = {
  render: () => {
    const [closed, setClosed] = useState<string[]>([]);
    const [withCount, setWithCount] = useState<string[]>(MANY.slice(0, 11).map((o) => o.value));
    return (
      <main style={{ minHeight: 360, padding: 16 }}>
        <h1 style={h1Style}>Filter dropdown — three states (multi-select)</h1>
        <div style={{ display: "flex", gap: 32, alignItems: "flex-start", flexWrap: "wrap" }}>
          <section>
            <h2 style={h2Style}>Closed, no filter</h2>
            <Dropdown
              label="Skills"
              options={SKILLS}
              selection="multi"
              value={closed}
              onChange={setClosed}
            />
          </section>
          <section>
            <h2 style={h2Style}>Open</h2>
            <Dropdown label="Skills" options={SKILLS} selection="multi" defaultOpen />
          </section>
          <section>
            <h2 style={h2Style}>Closed, 9+ selected</h2>
            <Dropdown
              label="Skills"
              options={MANY}
              selection="multi"
              value={withCount}
              onChange={setWithCount}
            />
          </section>
        </div>
      </main>
    );
  },
};

export const MultiSelectScrolling: Story = {
  render: () => (
    <main style={{ minHeight: 420, padding: 16 }}>
      <h1 style={h1Style}>Multi-select scrolling (20 items, max 8 visible)</h1>
      <Dropdown label="Skills" options={MANY} selection="multi" defaultOpen />
    </main>
  ),
};

const COLS_2 = Array.from({ length: 16 }, (_, i) => ({ value: `c2-${i}`, label: `Option ${i + 1}` }));
const COLS_3 = Array.from({ length: 24 }, (_, i) => ({ value: `c3-${i}`, label: `Option ${i + 1}` }));
const COLS_4 = Array.from({ length: 32 }, (_, i) => ({ value: `c4-${i}`, label: `Option ${i + 1}` }));

export const TwoColumn: Story = {
  render: () => (
    <main style={{ minHeight: 360, padding: 16 }}>
      <h1 style={h1Style}>Two columns (Figma 254:708 "2 rows")</h1>
      <Dropdown label="Skills" options={COLS_2} selection="multi" columns={2} defaultOpen />
    </main>
  ),
};

export const ThreeColumn: Story = {
  render: () => (
    <main style={{ minHeight: 360, padding: 16 }}>
      <h1 style={h1Style}>Three columns (Figma 254:708 "3 rows")</h1>
      <Dropdown label="Skills" options={COLS_3} selection="multi" columns={3} defaultOpen />
    </main>
  ),
};

export const FourColumn: Story = {
  render: () => (
    <main style={{ minHeight: 360, padding: 16 }}>
      <h1 style={h1Style}>Four columns (Figma 254:708 "4 rows")</h1>
      <Dropdown label="Skills" options={COLS_4} selection="multi" columns={4} defaultOpen />
    </main>
  ),
};

/** Number dropdown (Figma 182:299 "number dropdown" variant — 632:3150 closed /
 *  632:3154 open): `hug` shrinks the trigger to its content (min-width 80px)
 *  for compact numeric values. */
export const NumberDropdown: Story = {
  render: () => {
    const numbers: DropdownOption[] = Array.from({ length: 10 }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
    return (
      <main style={{ minHeight: 420, padding: 16 }}>
        <h1 style={h1Style}>Number dropdown (hug width)</h1>
        <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
          <section>
            <h2 style={h2Style}>Closed</h2>
            <Dropdown hug label="Number" options={numbers} defaultValue={["10"]} />
          </section>
          <section>
            <h2 style={h2Style}>Open</h2>
            <Dropdown hug label="Number" options={numbers} defaultValue={["10"]} defaultOpen />
          </section>
        </div>
      </main>
    );
  },
};

/** Rubric selector (Figma "Rubric selecter" 632:4069 — closed 632:4067 /
 *  open 632:4068): pure composition of the hug number-dropdown trigger and the
 *  300px scrolling window — a score picker with values 2–10, default 5.
 *  9 options > maxVisibleItems 8, so the window scrolls, exactly as authored. */
export const RubricSelector: Story = {
  render: () => {
    const scores: DropdownOption[] = Array.from({ length: 9 }, (_, i) => ({
      value: String(i + 2),
      label: String(i + 2),
    }));
    return (
      <main style={{ minHeight: 420, padding: 16 }}>
        <h1 style={h1Style}>Rubric selector (score 2–10)</h1>
        <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
          <section>
            <h2 style={h2Style}>Closed</h2>
            <Dropdown hug label="Rubric score" options={scores} defaultValue={["5"]} />
          </section>
          <section>
            <h2 style={h2Style}>Open</h2>
            <Dropdown hug label="Rubric score" options={scores} defaultValue={["5"]} defaultOpen />
          </section>
        </div>
      </main>
    );
  },
};

/** Items selector (Figma "Items selector" 786:2570 — closed 786:2575 / open
 *  786:2571): the sub-8 number dropdown, five page-size choices. Five options
 *  don't scroll, so before 786:2570 the window fell back to the text
 *  variants' 120px floor and stuck out past the 80px hug trigger; the window
 *  now hugs whenever the trigger does (`.menuHug`). "Item dropdown"
 *  (786:2680) is the labelled composition — body/sm "Items", space/6 from
 *  the selector — as a page footer places it. */
export const ItemsSelector: Story = {
  render: () => {
    const sizes: DropdownOption[] = ["10", "20", "30", "40", "50"].map((v) => ({
      value: v,
      label: v,
    }));
    return (
      <main style={{ minHeight: 420, padding: 16 }}>
        <h1 style={h1Style}>Items selector (10–50)</h1>
        <div style={{ display: "flex", gap: 32, alignItems: "flex-start" }}>
          <section>
            <h2 style={h2Style}>Closed</h2>
            <Dropdown hug label="Items per page" options={sizes} defaultValue={["10"]} />
          </section>
          <section>
            <h2 style={h2Style}>Open</h2>
            <Dropdown hug label="Items per page" options={sizes} defaultValue={["10"]} defaultOpen />
          </section>
          <section>
            <h2 style={h2Style}>Item dropdown (786:2680)</h2>
            <div style={{ display: "flex", gap: "var(--space-6)", alignItems: "center" }}>
              <span
                style={{
                  font: "var(--font-body-sm-size) / var(--font-body-sm-lh) var(--font-sans)",
                  color: "var(--color-text-primary)",
                }}
              >
                Items
              </span>
              <Dropdown hug label="Items per page" options={sizes} defaultValue={["10"]} />
            </div>
          </section>
        </div>
      </main>
    );
  },
};

/** Type-to-filter (Figma 182:299 "Open start typing" 483:545 / "Open typing"
 *  483:977): `searchable` swaps the open trigger for a text input; typing
 *  filters the option list. Try typing "sc" or pressing a letter while the
 *  closed trigger is focused. */
export const Searchable: Story = {
  render: () => (
    <main style={{ minHeight: 420, padding: 16 }}>
      <h1 style={h1Style}>Type-to-filter (searchable)</h1>
      <Dropdown label="Skills" options={ROLES} searchable defaultOpen />
    </main>
  ),
};

/* ---------- Misc ---------- */

export const Controlled: Story = {
  render: () => {
    const [selected, setSelected] = useState<string[]>(["react"]);
    return (
      <main style={{ minHeight: 360, padding: 16 }}>
        <h1 style={h1Style}>Controlled (single-select)</h1>
        <Dropdown
          label="Skills"
          options={SKILLS}
          selection="single"
          value={selected}
          onChange={setSelected}
        />
        <p style={{ marginTop: 24, font: "var(--font-body-xs-size) / var(--font-body-xs-lh) var(--font-sans)" }}>
          Selected: <code>{JSON.stringify(selected)}</code>
        </p>
      </main>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <main style={{ minHeight: 200, padding: 16 }}>
      <h1 style={h1Style}>Disabled</h1>
      <Dropdown label="Skills" options={SKILLS} disabled />
    </main>
  ),
};

export const DisabledOptions: Story = {
  render: () => (
    <main style={{ minHeight: 360, padding: 16 }}>
      <h1 style={h1Style}>Disabled options (single-select)</h1>
      <Dropdown
        label="Skills"
        selection="single"
        options={[
          { value: "react", label: "React" },
          { value: "ts", label: "TypeScript", disabled: true },
          { value: "css", label: "CSS" },
          { value: "node", label: "Node.js", disabled: true },
          { value: "design", label: "Design" },
        ]}
        defaultOpen
      />
    </main>
  ),
};

const ROLES: DropdownOption[] = [
  { value: "engagement-manager", label: "Engagement Manager" },
  { value: "product-owner", label: "Product Owner" },
  { value: "ux-designer", label: "UX Designer" },
  { value: "software-engineer", label: "Software Engineer" },
  { value: "qa-analyst", label: "Quality Assurance Analyst" },
  { value: "marketing-specialist", label: "Marketing Specialist" },
  { value: "data-scientist", label: "Data Scientist" },
  { value: "customer-success-manager", label: "Customer Success Manager" },
];

/** Single-select with optional leading icons (Figma menu-item 215:161
 *  `iconLeft` variant). The icon inherits the row colour, so it goes white on
 *  the selected forest row. */
export const WithIcons: Story = {
  render: () => (
    <main style={{ minHeight: 320, padding: 16 }}>
      <h1 style={h1Style}>Single-select with leading icons</h1>
      <Dropdown
        label="Insights"
        selection="single"
        width={220}
        defaultOpen
        defaultValue={["home"]}
        options={[
          { value: "home", label: "Home", icon: "home" },
          { value: "reports", label: "Reports", icon: "reports" },
          { value: "team", label: "Team", icon: "team" },
          { value: "settings", label: "My settings", icon: "my-settings" },
        ]}
      />
    </main>
  ),
};

/** Titled sections (Figma 215:243 "Title" window). Rows are grouped under
 *  label/sm headings (20px between sections); selection + keyboard nav run
 *  across the flattened option list. */
export const Sections: Story = {
  render: () => (
    <main style={{ minHeight: 460, padding: 16 }}>
      <h1 style={h1Style}>Single-select with section titles</h1>
      <Dropdown
        label="Assign to"
        selection="single"
        width={220}
        defaultOpen
        defaultValue={["alex"]}
        sections={[
          {
            title: "Engineering",
            options: [
              { value: "alex", label: "Alex Rivera" },
              { value: "sam", label: "Sam Chen" },
            ],
          },
          {
            title: "Design",
            options: [
              { value: "jordan", label: "Jordan Lee" },
              { value: "taylor", label: "Taylor Kim" },
            ],
          },
        ]}
      />
    </main>
  ),
};

/** Action-dropdown variant (Figma "Change role" 501:2915, Type=Role): `size="md"`
 *  14px trigger, `staticLabel` keeps the "Change role" label after picking, and
 *  the selected row shows the forest/white check. Open trigger stroke is
 *  border/focus (moss). Figma instance width is 194px. */
export const ChangeRole: Story = {
  render: () => (
    <main style={{ minHeight: 420, padding: 16, display: "flex", gap: 24 }}>
      <div>
        <h2 style={h2Style}>Closed</h2>
        <Dropdown
          label="Change role"
          size="md"
          width={194}
          staticLabel
          options={ROLES}
          defaultValue={["engagement-manager"]}
        />
      </div>
      <div>
        <h2 style={h2Style}>Open</h2>
        <Dropdown
          label="Change role"
          size="md"
          width={194}
          staticLabel
          options={ROLES}
          defaultValue={["engagement-manager"]}
          defaultOpen
        />
      </div>
    </main>
  ),
};

const ROUNDS: DropdownOption[] = [
  { value: "1", label: "1 round" },
  { value: "2", label: "2 rounds" },
  { value: "3", label: "3 rounds" },
  { value: "4", label: "4 rounds" },
  { value: "5", label: "5 rounds" },
  { value: "6", label: "6 rounds" },
];

/** Action-dropdown, Type=Rounds (Figma 501:2915 nodes 624:1663 / 624:1665) —
 *  same component as ChangeRole with rounds content. */
export const ChangeRounds: Story = {
  render: () => (
    <main style={{ minHeight: 360, padding: 16, display: "flex", gap: 24 }}>
      <div>
        <h2 style={h2Style}>Closed</h2>
        <Dropdown
          label="Change rounds"
          size="md"
          width={194}
          staticLabel
          options={ROUNDS}
          defaultValue={["1"]}
        />
      </div>
      <div>
        <h2 style={h2Style}>Open</h2>
        <Dropdown
          label="Change rounds"
          size="md"
          width={194}
          staticLabel
          options={ROUNDS}
          defaultValue={["1"]}
          defaultOpen
        />
      </div>
    </main>
  ),
};
