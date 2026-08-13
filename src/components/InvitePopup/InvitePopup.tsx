import { forwardRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "../Button";
import { Dropdown, type DropdownOption } from "../Dropdown";
import { Input } from "../Input";
import styles from "./InvitePopup.module.css";

export interface InvitePopupSubmit {
  /** Current email value, exactly as typed (the consumer trims). */
  email: string;
  /** The chosen organisation's `value`, "" when nothing is chosen. */
  organisation: string;
}

export interface InvitePopupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSubmit" | "title"> {
  /** Panel heading (heading/h5). Defaults to the authored "Invite a user". */
  title?: ReactNode;
  /** Supporting copy under the heading (body/sm). Defaults to the frame's copy. */
  description?: ReactNode;
  /** Label for the email input. Defaults to `"Email"` (the frame authors a
   *  trailing space — trimmed here). */
  emailLabel?: string;
  /** Placeholder for the email input (Figma authors the placeholder variant,
   *  `color/input/placeholder` — re-authored by the designer 2026-08-06). */
  emailPlaceholder?: string;
  /** Initial email value. */
  defaultEmail?: string;
  /** Visible caption above the organisation dropdown (body/xs, the Input
   *  label pattern). Defaults to `"Organisation"`. */
  organisationLabel?: ReactNode;
  /** The Dropdown's `label` — its trigger text while nothing is chosen AND
   *  its accessible name (the component has no separate placeholder; the
   *  frame authors this text in text/primary, which is exactly the DS
   *  Dropdown's unselected rendering). Defaults to `"Choose an organisation"`. */
  organisationPrompt?: string;
  /** Organisations offered by the dropdown, in display order. Pass `null` to
   *  omit the organisation group entirely — for consumers whose invite is
   *  intrinsically scoped to one organisation, so a picker would be a
   *  question with one answer. With `null` the completeness gate is the
   *  email alone and `onSubmit` reports `organisation: ""`. Behaviour beyond
   *  Figma, same null-to-omit grammar as `organisationHint`. */
  organisations?: DropdownOption[] | null;
  /** Initially-chosen organisation `value`. */
  defaultOrganisation?: string;
  /** Helper copy under the dropdown (body/xs — the frame authors it in
   *  text/primary, deliberately darker than Input's muted hint). Defaults to
   *  the authored copy; pass `null` to omit. */
  organisationHint?: ReactNode;
  /** Replaces BOTH fields with a short explanation (body/sm) when inviting
   *  is impossible (e.g. no organisation is connected to the sign-in
   *  provider). The primary CTA stays asleep. Behaviour beyond Figma. */
  unavailableNote?: ReactNode;
  /** Disables the fields and both CTAs while a submit is in flight.
   *  Behaviour beyond Figma. */
  pending?: boolean;
  /** Error line under the fields (body/xs, `--color-danger-text` — the Input
   *  error-hint precedent). Announced via role="alert". Behaviour beyond Figma. */
  errorMessage?: ReactNode;
  /** Fires with the field values when the primary CTA is clicked. */
  onSubmit?: (values: InvitePopupSubmit) => void;
  /** Fires when Cancel is clicked. */
  onCancel?: () => void;
  /** Primary CTA copy. Defaults to `"Invite"` — the frame still carries the
   *  sibling variant's "Add and preview" (designer to re-author; agreed
   *  2026-08-06). */
  submitLabel?: ReactNode;
  /** Cancel CTA copy. Defaults to `"Cancel"`. */
  cancelLabel?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * The invite-a-user popup (Figma "Agent block editing" set `697:4102`,
 * variant `789:2839` "Invite a user", added 2026-08-06) — the vendor plane's
 * invitation dialog. The same white `radius/xl` card as `AgentBlockEditing`
 * (40px padding and gaps, right-aligned ghost Cancel + primary CTA): a
 * heading + description, an "Email" `Input`, and the labelled full-width
 * `Dropdown` composition `789:3091` — body/xs caption, `width="100%"`
 * trigger (its 8/16 padding and open `border/focus` stroke are the
 * component's own), body/xs helper line below at an 8px gap.
 *
 * The primary CTA sleeps (native `disabled`) until both fields hold a value
 * — unlike `AgentBlockEditing`'s differs-from-default gate, an invite needs
 * BOTH an address and an organisation, so the gate is completeness, not
 * change. Fills its container (the Figma instance is a 628px example);
 * positioning (inline, Modal…) is the consumer's job. Mode-aware with no
 * new tokens.
 */
export const InvitePopup = forwardRef<HTMLDivElement, InvitePopupProps>(
  function InvitePopup(
    {
      title = "Invite a user",
      description = "We’ll email an invitation to this address. They can then sign in with their work Google account, and they join as a member — make them an org admin from their page afterwards if they need one.",
      emailLabel = "Email",
      emailPlaceholder = "ex: name@company.com",
      defaultEmail = "",
      organisationLabel = "Organisation",
      organisationPrompt = "Choose an organisation",
      organisations = [],
      defaultOrganisation = "",
      organisationHint = "Only organisations connected to the sign-in provider are listed — an invitation into any other can’t be sent yet.",
      unavailableNote,
      pending = false,
      errorMessage,
      onSubmit,
      onCancel,
      submitLabel = "Invite",
      cancelLabel = "Cancel",
      className,
      ...rest
    },
    ref,
  ) {
    const [email, setEmail] = useState(defaultEmail);
    const [organisation, setOrganisation] = useState(defaultOrganisation);

    // `null` = the consumer's invite is single-org, so there is no dropdown
    // and the organisation half of the gate falls away.
    const withOrganisation = organisations !== null;

    // Completeness gate: an invite needs every rendered field, so the CTA
    // wakes only when each holds a value — and never while unavailable or
    // in flight.
    const canSubmit =
      !unavailableNote &&
      !pending &&
      email.trim() !== "" &&
      (!withOrganisation || organisation !== "");

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.content}>
          <div className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            {description != null && <p className={styles.description}>{description}</p>}
          </div>
          {unavailableNote != null ? (
            <p className={styles.unavailable}>{unavailableNote}</p>
          ) : (
            <>
              <Input
                label={emailLabel}
                type="email"
                placeholder={emailPlaceholder}
                value={email}
                disabled={pending}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.field}
              />
              {withOrganisation && (
                <div className={styles.organisationGroup}>
                  <div className={styles.organisationField}>
                    <span className={styles.fieldLabel}>{organisationLabel}</span>
                    <Dropdown
                      label={organisationPrompt}
                      options={organisations}
                      selection="single"
                      width="100%"
                      disabled={pending}
                      value={organisation === "" ? [] : [organisation]}
                      onChange={(next) => setOrganisation(next[0] ?? "")}
                    />
                  </div>
                  {organisationHint != null && (
                    <p className={styles.hint}>{organisationHint}</p>
                  )}
                </div>
              )}
            </>
          )}
          {errorMessage != null && (
            <p role="alert" className={styles.error}>
              {errorMessage}
            </p>
          )}
        </div>
        <div className={styles.actions}>
          <Button variant="ghost" size="md" disabled={pending} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!canSubmit}
            onClick={() => onSubmit?.({ email, organisation })}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    );
  },
);
