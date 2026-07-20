import { forwardRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { Textarea } from "../Textarea";
import styles from "./AgentBlockEditing.module.css";

export interface AgentBlockEditingSubmit {
  /** Current block-title value ("" when the title field is hidden). */
  blockTitle: string;
  /** Current custom-instructions value. */
  instructions: string;
}

export interface AgentBlockEditingProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onSubmit" | "title"> {
  /** Panel heading (heading/h5). */
  title?: ReactNode;
  /** Supporting copy under the heading (body/sm). */
  description?: ReactNode;
  /** Show the "Block title" input (the Figma `editTitleInput` boolean).
   *  Defaults to `true`; pass `false` for blocks whose name isn't editable
   *  (e.g. Master instructions). */
  showBlockTitle?: boolean;
  /** Initial block-title value. */
  defaultBlockTitle?: string;
  /** Initial custom-instructions value. */
  defaultInstructions?: string;
  /** Label for the title input. Defaults to `"Block title"`. */
  blockTitleLabel?: string;
  /** Placeholder for the title input. */
  blockTitlePlaceholder?: string;
  /** Show the "Custom instructions" textarea. Defaults to `true`; pass
   *  `false` for title-only editing (e.g. renaming a score label) — the
   *  submit payload then reports `instructions: ""`. */
  showInstructions?: boolean;
  /** Label for the instructions textarea. Defaults to `"Custom instructions"`. */
  instructionsLabel?: string;
  /** Placeholder for the instructions textarea. */
  instructionsPlaceholder?: string;
  /** Fires with the field values when the primary CTA is clicked. */
  onSubmit?: (values: AgentBlockEditingSubmit) => void;
  /** Fires when Cancel is clicked. */
  onCancel?: () => void;
  /** Primary CTA copy. Defaults to `"Add and preview"`. */
  submitLabel?: ReactNode;
  /** Cancel CTA copy. Defaults to `"Cancel"`. */
  cancelLabel?: ReactNode;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

/**
 * The block-editing panel (Figma "Agent block editing" `697:4101`, added
 * 2026-07-15) — the surface a `ToggleOptionChat` pencil (`onEdit`) opens now
 * that rows are no longer inline-editable. A white `radius/xl` card (40px
 * padding and gaps) holding a heading + description, an optional "Block
 * title" `Input`, a "Custom instructions" `Textarea`, and a right-aligned
 * Cancel (ghost) + "Add and preview" (primary) footer. The primary CTA stays
 * in the sleep state (native `disabled`) until an input has been made in
 * either field (a value differs from its seeded default); reverting both
 * puts it back to sleep. Fills its container (the Figma
 * instance is a 628px example); positioning (inline, Modal…) is the
 * consumer's job. Mode-aware with no new tokens.
 */
export const AgentBlockEditing = forwardRef<HTMLDivElement, AgentBlockEditingProps>(
  function AgentBlockEditing(
    {
      title = "Your instructions",
      description,
      showBlockTitle = true,
      defaultBlockTitle = "",
      defaultInstructions = "",
      blockTitleLabel = "Block title",
      blockTitlePlaceholder = "Enter your block title here...",
      showInstructions = true,
      instructionsLabel = "Custom instructions",
      instructionsPlaceholder = "Enter your instructions for this section here...",
      onSubmit,
      onCancel,
      submitLabel = "Add and preview",
      cancelLabel = "Cancel",
      className,
      ...rest
    },
    ref,
  ) {
    const [blockTitle, setBlockTitle] = useState(defaultBlockTitle);
    const [instructions, setInstructions] = useState(defaultInstructions);

    // Active as soon as an input has been made in EITHER field (per the
    // designer, 2026-07-15) — i.e. a value differs from its seeded default;
    // reverting both puts the CTA back to sleep. This is why the Figma mock
    // shows a filled "About the role" with the CTA still asleep.
    const canSubmit =
      (showInstructions && instructions !== defaultInstructions) ||
      (showBlockTitle && blockTitle !== defaultBlockTitle);

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.content}>
          <div className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            {description != null && <p className={styles.description}>{description}</p>}
          </div>
          {showBlockTitle && (
            <Input
              label={blockTitleLabel}
              placeholder={blockTitlePlaceholder}
              value={blockTitle}
              onChange={(e) => setBlockTitle(e.target.value)}
              className={styles.field}
            />
          )}
          {showInstructions && (
            <Textarea
              label={instructionsLabel}
              placeholder={instructionsPlaceholder}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className={styles.field}
            />
          )}
        </div>
        <div className={styles.actions}>
          <Button variant="ghost" size="md" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant="primary"
            size="md"
            disabled={!canSubmit}
            onClick={() =>
              onSubmit?.({
                blockTitle: showBlockTitle ? blockTitle : "",
                instructions: showInstructions ? instructions : "",
              })
            }
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    );
  },
);
