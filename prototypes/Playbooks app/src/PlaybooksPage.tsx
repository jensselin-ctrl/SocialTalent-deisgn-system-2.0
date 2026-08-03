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

  // Header (title + toggle) reveals once, on first load.
  const firstLoad = useRef(true);
  const [headerDone, setHeaderDone] = useState(false);
  const headerAnimating = firstLoad.current && !headerDone;
  useEffect(() => {
    firstLoad.current = false;
    const t = setTimeout(() => setHeaderDone(true), 2400);
    return () => clearTimeout(t);
  }, []);

  // Content cascade (labels + cards) reveals once, on first load — same idiom
  // as the header above, sharing its firstLoad ref. It used to replay on every
  // view change: with ROW at 180ms across seven rows the last card starts at
  // 1420ms and its 520ms reveal settles at ~1.94s, so the All / My playbooks
  // toggle — the one control here anyone flips repeatedly — took two seconds
  // to come to rest. Stagger belongs on arrival, not on a filter.
  const [contentDone, setContentDone] = useState(false);
  const contentAnimating = firstLoad.current && !contentDone;
  useEffect(() => {
    const t = setTimeout(() => setContentDone(true), 2400);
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
  // small cards (Figma 456:12451) — no featured-row / section split. Card
  // order follows the Figma frame via `mineOrder`.
  const myPlaybooks = useMemo(
    () =>
      [...FEATURED, ...SECTIONS.flatMap((s) => s.items)]
        .filter((p) => p.mine)
        .sort((a, b) => (a.mineOrder ?? Infinity) - (b.mineOrder ?? Infinity)),
    [],
  );

  const open = (p: Playbook) => {
    onOpenPlaybook?.(p);
  };

  // Delay helpers + class composition for the intro cascade.
  const delayStyle = (ms: number, active: boolean): CSSProperties | undefined =>
    active ? ({ "--reveal-delay": `${ms}ms` } as CSSProperties) : undefined;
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
        <div className={clsx(styles.content, (headerAnimating || contentAnimating) && styles.shimmerScope)}>
          <header className={styles.header}>
            <h1
              className={clsx(styles.title, headerAnimating && styles.reveal, headerAnimating && styles.titleShimmer)}
              style={delayStyle(0, headerAnimating)}
            >
              SocialTalent AI Playbooks
            </h1>
            <div className={clsx(headerAnimating && styles.reveal)} style={delayStyle(60, headerAnimating)}>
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
              <h2
                id="mine-label"
                className={clsx(
                  styles.sectionLabel,
                  contentAnimating && styles.reveal,
                  contentAnimating && styles.labelShimmer,
                )}
                style={delayStyle(labelDelay(0), contentAnimating)}
              >
                Playbooks activated in my org.
              </h2>
              <div className={styles.myGrid}>
                {myPlaybooks.map((p, i) => (
                  <PlaybookOption
                    key={p.id}
                    variant="small"
                    icon={p.icon}
                    title={p.title}
                    description={p.description}
                    onClick={() => open(p)}
                    className={clsx(contentAnimating && styles.card, contentAnimating && styles.reveal)}
                    style={delayStyle(cardDelay(Math.floor(i / 3), i % 3), contentAnimating)}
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
                      contentAnimating && styles.reveal,
                      contentAnimating && styles.labelShimmer,
                    )}
                    style={delayStyle(labelDelay(0), contentAnimating)}
                  >
                    Featured
                  </h2>
                  <div className={styles.featuredRow}>
                    {featured.map((p, col) => (
                      <PlaybookOption
                        key={p.id}
                        variant="featured"
                        scheme={(((col % 3) + 1) as 1 | 2 | 3)}
                        icon={p.icon}
                        title={p.title}
                        description={p.description}
                        onClick={() => open(p)}
                        className={clsx(contentAnimating && styles.card, contentAnimating && styles.reveal)}
                        style={delayStyle(cardDelay(0, col), contentAnimating)}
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
                          contentAnimating && styles.reveal,
                          contentAnimating && styles.labelShimmer,
                        )}
                        style={delayStyle(labelDelay(row), contentAnimating)}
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
                            className={clsx(contentAnimating && styles.card, contentAnimating && styles.reveal)}
                            style={delayStyle(cardDelay(row, col), contentAnimating)}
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
