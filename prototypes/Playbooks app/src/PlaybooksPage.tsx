import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  Sidebar,
  SidebarItem,
  Initials,
  TooltipTrigger,
  SegmentedToggle,
  PlaybookOption,
  type IconName,
} from "@design-system";
import { FEATURED, SECTIONS, type Playbook } from "./playbooks.data";
import styles from "./PlaybooksPage.module.css";

const USER_NAME = "Gavin Fogarty";

const NAV: { id: string; icon: IconName; label: string }[] = [
  { id: "home", icon: "home", label: "Home" },
  { id: "editor", icon: "edit-pencil", label: "Playbook editor" },
  { id: "campaigns", icon: "email", label: "Campaigns" },
  { id: "data", icon: "data-sources", label: "Data sources" },
  { id: "apps", icon: "grid", label: "Integrations" },
];

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "mine", label: "My playbooks" },
];

// Intro-cascade timing (ms). Rows animate top-to-bottom, cards left-to-right.
const HEAD = 120; // delay before the first row, after the header
const ROW = 180; // per-row offset
const STEP = 80; // per-column offset within a row
const CARD_OFFSET = 60; // cards start just after their section label
const clsx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

export interface PlaybooksPageProps {
  /** Navigate to a playbook's editor when its card is clicked. */
  onOpenPlaybook?: (playbook: Playbook) => void;
}

export function PlaybooksPage({ onOpenPlaybook }: PlaybooksPageProps = {}) {
  const [activeNav, setActiveNav] = useState("home");
  const [filter, setFilter] = useState("all");

  // Run the entrance cascade only on the very first render, then settle to the
  // plain static styles (so filter toggles never re-animate).
  const firstLoad = useRef(true);
  const [introDone, setIntroDone] = useState(false);
  const animating = firstLoad.current && !introDone;
  useEffect(() => {
    firstLoad.current = false;
    const t = setTimeout(() => setIntroDone(true), 2400);
    return () => clearTimeout(t);
  }, []);

  const mineOnly = filter === "mine";
  const keep = (p: Playbook) => !mineOnly || p.mine;

  const featured = useMemo(() => FEATURED.filter(keep), [mineOnly]);
  const sections = useMemo(
    () =>
      SECTIONS.map((s) => ({ ...s, items: s.items.filter(keep) })).filter(
        (s) => s.items.length > 0,
      ),
    [mineOnly],
  );

  // "My playbooks" view: a flat grid of every activated agent, shown as
  // featured cards (Figma 456:12451) — no featured-row / section split.
  const myPlaybooks = useMemo(
    () => [...FEATURED, ...SECTIONS.flatMap((s) => s.items)].filter((p) => p.mine),
    [],
  );

  const open = (p: Playbook) => {
    onOpenPlaybook?.(p);
  };

  // Delay helpers + class composition for the intro cascade.
  const delayStyle = (ms: number): CSSProperties | undefined =>
    animating ? ({ "--reveal-delay": `${ms}ms` } as CSSProperties) : undefined;
  const labelDelay = (row: number) => HEAD + row * ROW;
  const cardDelay = (row: number, col: number) => HEAD + row * ROW + CARD_OFFSET + col * STEP;

  return (
    <div className={styles.shell}>
      <Sidebar
        footer={
          <>
            <SidebarItem icon="ai-powered" label="Agents" onClick={() => {}} />
            <SidebarItem icon="admin" label="Settings" onClick={() => {}} />
            <TooltipTrigger content={USER_NAME} placement="right" size="sm">
              <Initials name={USER_NAME} aria-label={USER_NAME} tabIndex={0} role="button" />
            </TooltipTrigger>
          </>
        }
      >
        {NAV.map((n) => (
          <SidebarItem
            key={n.id}
            icon={n.icon}
            label={n.label}
            selected={activeNav === n.id}
            onClick={() => setActiveNav(n.id)}
          />
        ))}
      </Sidebar>

      <main className={styles.main}>
        <div className={clsx(styles.content, animating && styles.shimmerScope)}>
          <header className={styles.header}>
            <h1
              className={clsx(styles.title, animating && styles.reveal, animating && styles.titleShimmer)}
              style={delayStyle(0)}
            >
              SocialTalent AI Playbooks
            </h1>
            <div className={clsx(animating && styles.reveal)} style={delayStyle(60)}>
              <SegmentedToggle
                aria-label="Filter playbooks"
                options={FILTER_OPTIONS}
                value={filter}
                onChange={setFilter}
              />
            </div>
          </header>

          {mineOnly ? (
            <section className={styles.featuredBlock} aria-labelledby="mine-label">
              <h2 id="mine-label" className={clsx(styles.sectionLabel, styles.featuredLabel)}>
                Playbooks activated in my org.
              </h2>
              <div className={styles.featuredGrid}>
                {myPlaybooks.map((p) => (
                  <PlaybookOption
                    key={p.id}
                    variant="featured"
                    icon={p.icon}
                    title={p.title}
                    description={p.description}
                    onClick={() => open(p)}
                  />
                ))}
              </div>
            </section>
          ) : (
            <>
              {featured.length > 0 && (
                <section className={styles.featuredBlock} aria-labelledby="featured-label">
                  <h2
                    id="featured-label"
                    className={clsx(
                      styles.sectionLabel,
                      styles.featuredLabel,
                      animating && styles.reveal,
                      animating && styles.labelShimmer,
                    )}
                    style={delayStyle(labelDelay(0))}
                  >
                    Most popular agents
                  </h2>
                  <div className={styles.featuredRow}>
                    {featured.map((p, col) => (
                      <PlaybookOption
                        key={p.id}
                        variant="featured"
                        icon={p.icon}
                        title={p.title}
                        description={p.description}
                        onClick={() => open(p)}
                        className={clsx(animating && styles.card, animating && styles.reveal)}
                        style={delayStyle(cardDelay(0, col))}
                      />
                    ))}
                  </div>
                </section>
              )}

              <div className={styles.sections}>
                {sections.map((section, si) => {
                  const row = si + 1; // featured is row 0
                  return (
                    <section
                      key={section.label}
                      className={styles.section}
                      aria-labelledby={`section-${section.label}`}
                    >
                      <h2
                        id={`section-${section.label}`}
                        className={clsx(
                          styles.sectionLabel,
                          animating && styles.reveal,
                          animating && styles.labelShimmer,
                        )}
                        style={delayStyle(labelDelay(row))}
                      >
                        {section.label}
                      </h2>
                      <div className={styles.grid}>
                        {section.items.map((p, col) => (
                          <PlaybookOption
                            key={p.id}
                            variant="small"
                            icon={p.icon}
                            title={p.title}
                            description={p.description}
                            onClick={() => open(p)}
                            className={clsx(animating && styles.card, animating && styles.reveal)}
                            style={delayStyle(cardDelay(row, col))}
                          />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
