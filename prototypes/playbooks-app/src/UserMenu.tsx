import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Initials, UserMenuCard } from "@design-system";
import { setTheme, useTheme } from "./theme";
import styles from "./UserMenu.module.css";

/** The signed-in prototype user — the sidebar initials and the card's
 *  UserTag both derive from this one name, so they always match. */
export const USER_NAME = "Gavin Fogarty";
const USER_EMAIL = "gavin.fogarty@socialtalent.com";
const ORGS = [
  { value: "socialtalent", label: "SocialTalent" },
  { value: "socialtalent-demo", label: "SocialTalent Demo" },
];

/** px between the avatar and the card — the TooltipTrigger gap it replaces. */
const GAP = 8;
/** Grace period so the pointer can cross the gap from avatar to card. */
const CLOSE_DELAY_MS = 150;
const OPEN_DELAY_MS = 100;

/**
 * Sidebar-footer account avatar. Hover (or focus / click) opens the
 * design-system `UserMenuCard` to the right of the avatar, bottom-aligned
 * with it; it stays open while the pointer is over the avatar or the card.
 * The card's Dark mode switch drives the app-wide theme.
 */
export function UserMenu() {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [org, setOrg] = useState(ORGS[0].value);
  const [pos, setPos] = useState<{ left: number; bottom: number } | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cardId = useId();

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const show = useCallback((delay = OPEN_DELAY_MS) => {
    clear();
    timer.current = setTimeout(() => setOpen(true), delay);
  }, []);
  const hide = useCallback(() => {
    clear();
    timer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  }, []);
  useEffect(() => clear, []);

  // Portaled + fixed so the sidebar's overflow never clips it; re-measured on
  // scroll/resize while open.
  const place = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const r = anchor.getBoundingClientRect();
    // Clear the whole rail, not just the avatar, so the card never overlaps
    // the sidebar's edge.
    const rail = anchor.closest("nav")?.getBoundingClientRect();
    setPos({ left: (rail?.right ?? r.right) + GAP, bottom: window.innerHeight - r.bottom });
  }, []);
  useEffect(() => {
    if (!open) return;
    place();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, place]);

  const cardStyle: CSSProperties | undefined = pos
    ? { position: "fixed", left: pos.left, bottom: pos.bottom }
    : undefined;

  return (
    <span
      ref={anchorRef}
      className={styles.anchor}
      onMouseEnter={() => show()}
      onMouseLeave={hide}
    >
      <Initials
        name={USER_NAME}
        aria-label={USER_NAME}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? cardId : undefined}
        onClick={() => show(0)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
      />
      {open &&
        pos &&
        createPortal(
          <div
            id={cardId}
            role="dialog"
            aria-label="Account"
            className={styles.floater}
            style={cardStyle}
            onMouseEnter={() => clear()}
            onMouseLeave={hide}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide();
            }}
          >
            <UserMenuCard
              name={USER_NAME}
              email={USER_EMAIL}
              orgs={ORGS}
              selectedOrg={org}
              onOrgSelect={setOrg}
              darkMode={theme === "dark"}
              onDarkModeChange={(dark) => setTheme(dark ? "dark" : "light")}
              version="v2.1.10"
              onSignOut={() => setOpen(false)}
            />
          </div>,
          document.body,
        )}
    </span>
  );
}
