import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "../Button/Button";
import { TalkingIndicator } from "../TalkingIndicator/TalkingIndicator";
import { TooltipTrigger } from "../Tooltip/TooltipTrigger";
import { FileUploadCard } from "../FileUploadCard/FileUploadCard";
import type { UploadStatusState } from "../UploadStatus";
import styles from "./ChatInput.module.css";

export interface ChatInputHandle {
  /** Focus the underlying textarea. */
  focus(): void;
  /** Clear the textarea (only useful for uncontrolled usage). */
  clear(): void;
}

/** A file attached to the chat input, rendered as a `FileUploadCard` chip above the textarea. */
export interface ChatAttachment {
  /** Stable identifier, passed back to `onRemoveAttachment`. */
  id: string | number;
  /** File name shown on the chip. */
  fileName: string;
  /** Secondary line, e.g. "Document". */
  fileType?: string;
  /** Upload state of this file. Defaults to `"ready"`. */
  state?: UploadStatusState;
  /** Upload progress 0–100, used while `state="loading"`. */
  progress?: number;
}

export interface ChatInputProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Controlled text value. Pair with `onChange`. */
  value?: string;
  /** Uncontrolled initial value. Ignored when `value` is set. */
  defaultValue?: string;
  /** Fires on every textarea change. */
  onChange?: (value: string) => void;
  /** Placeholder shown when the textarea is empty. Defaults to `"Write a message..."`. */
  placeholder?: string;
  /** Submit handler — called when the user presses Enter (without Shift) or clicks Send.
   *  Receives the current text. In uncontrolled mode the textarea is cleared automatically
   *  after `onSend` returns. */
  onSend?: (value: string) => void;
  /** Click handler for the Add (plus) button on the left. */
  onAdd?: () => void;
  /** Click handler for the Record button (shown right-hand side when there's no text). */
  onRecord?: () => void;
  /** Click handler for the Stop button (shown right-hand side when `recording` is true). */
  onStopRecord?: () => void;
  /** When `true`, swaps the right-hand CTA for a `TalkingIndicator` + Stop button. */
  recording?: boolean;
  /** Optional disclaimer rendered below the box. ReactNode for fully custom markup,
   *  string for a built-in `<p>` (or `<a>` when `disclaimerHref` is also set). */
  disclaimer?: ReactNode;
  /** When provided alongside a string `disclaimer`, renders the disclaimer as a link. */
  disclaimerHref?: string;
  /** Per-button keyboard-shortcut hints surfaced in the tooltips. Each defaults to the
   *  string shown in the Figma frame. Set to `null` to hide. */
  tooltips?: {
    add?: ReactNode | null;
    record?: ReactNode | null;
    send?: ReactNode | null;
    stop?: ReactNode | null;
  };
  /** Hide all action buttons — useful for a read-only/embed presentation. */
  hideActions?: boolean;
  /** Prompt mode (Figma "Make it yours" agent block): never show the Record
   *  (mic) button — the right control is always Send, disabled until there's
   *  text or an attachment. */
  hideRecord?: boolean;
  /** Files attached to the message, rendered as `FileUploadCard` chips above the textarea. */
  attachments?: ChatAttachment[];
  /** Called with the attachment `id` when its remove (X) button is clicked. */
  onRemoveAttachment?: (id: ChatAttachment["id"]) => void;
}

const clsx = (...c: Array<string | false | null | undefined>) =>
  c.filter(Boolean).join(" ");

const DEFAULT_TOOLTIPS = {
  add: "Add files",
  record: "Click to record ⌘D",
  send: "Send",
  stop: "Click to stop recording ⌘K",
} as const;

/**
 * Chat input box ("Message box Coach ST" in Figma — nodes 330:1503 and 330:2097).
 * Auto-resizing textarea + Add (left) + state-driven right CTA:
 *   - while `recording` → TalkingIndicator + Stop button (secondary)
 *   - else when there's text → Send button (primary)
 *   - else → Record button (ghost)
 * Optional disclaimer slot below the box.
 */
export const ChatInput = forwardRef<ChatInputHandle, ChatInputProps>(function ChatInput(
  {
    value,
    defaultValue = "",
    onChange,
    placeholder = "Write a message...",
    onSend,
    onAdd,
    onRecord,
    onStopRecord,
    recording = false,
    disclaimer,
    disclaimerHref,
    tooltips,
    hideActions = false,
    hideRecord = false,
    attachments,
    onRemoveAttachment,
    className,
    ...rest
  },
  ref,
) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value! : internalValue;

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => textareaRef.current?.focus(),
      clear: () => {
        if (!isControlled) setInternalValue("");
      },
    }),
    [isControlled],
  );

  // Auto-grow the textarea to fit its content.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [currentValue]);

  const updateValue = useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const handleSend = useCallback(() => {
    const trimmed = currentValue.trim();
    // Allow sending with only attachments (no text) — used by prompt mode.
    if (!trimmed && (attachments?.length ?? 0) === 0) return;
    onSend?.(currentValue);
    if (!isControlled) setInternalValue("");
  }, [currentValue, isControlled, onSend, attachments]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const hasText = currentValue.trim().length > 0;
  const hasAttachments = (attachments?.length ?? 0) > 0;
  // Prompt mode (`hideRecord`) keeps Send visible but disabled until there's
  // something to send (text or an attachment).
  const canSend = hasText || hasAttachments;
  const t = { ...DEFAULT_TOOLTIPS, ...(tooltips ?? {}) };

  const renderRight = () => {
    if (recording) {
      return (
        <div className={styles.right}>
          <TalkingIndicator talking aria-label="Recording" />
          {t.stop !== null ? (
            <TooltipTrigger content={t.stop} size="sm" placement="top">
              <Button
                variant="secondary"
                size="md"
                iconOnly="pause-recording"
                aria-label="Stop recording"
                onClick={onStopRecord}
              />
            </TooltipTrigger>
          ) : (
            <Button
              variant="secondary"
              size="md"
              iconOnly="pause-recording"
              aria-label="Stop recording"
              onClick={onStopRecord}
            />
          )}
        </div>
      );
    }
    if (hasText || hideRecord) {
      const sendBtn = (
        <Button
          variant="primary"
          size="md"
          iconOnly="arrow-up"
          aria-label="Send message"
          disabled={hideRecord && !canSend}
          onClick={handleSend}
        />
      );
      // In prompt mode the disabled Send has no actionable tooltip.
      return t.send !== null && canSend ? (
        <TooltipTrigger content={t.send} size="sm" placement="top">
          {sendBtn}
        </TooltipTrigger>
      ) : (
        sendBtn
      );
    }
    const recBtn = (
      <Button
        variant="ghost"
        size="md"
        iconOnly="podcast"
        aria-label="Record voice message"
        onClick={onRecord}
      />
    );
    return t.record !== null ? (
      <TooltipTrigger content={t.record} size="sm" placement="top">
        {recBtn}
      </TooltipTrigger>
    ) : (
      recBtn
    );
  };

  const addBtn = (
    <Button
      variant="ghost"
      size="md"
      iconOnly="add"
      aria-label="Add files"
      onClick={onAdd}
    />
  );

  const disclaimerNode = (() => {
    if (!disclaimer) return null;
    if (typeof disclaimer === "string" && disclaimerHref) {
      return (
        <a
          className={`${styles.disclaimer} ${styles.disclaimerLink}`}
          href={disclaimerHref}
          target="_blank"
          rel="noreferrer"
        >
          {disclaimer}
        </a>
      );
    }
    if (typeof disclaimer === "string") {
      return <p className={styles.disclaimer}>{disclaimer}</p>;
    }
    return <div className={styles.disclaimer}>{disclaimer}</div>;
  })();

  return (
    <div className={clsx(styles.wrap, className)} {...rest}>
      <div className={clsx(styles.box, (hasText || recording || hasAttachments) && styles.active)}>
        <div className={styles.inner}>
          {attachments && attachments.length > 0 && (
            <div className={styles.attachments}>
              {attachments.map((a) => (
                <FileUploadCard
                  key={a.id}
                  fileName={a.fileName}
                  fileType={a.fileType}
                  state={a.state}
                  progress={a.progress}
                  onRemove={() => onRemoveAttachment?.(a.id)}
                />
              ))}
            </div>
          )}
          <textarea
            ref={textareaRef}
            className={styles.input}
            placeholder={placeholder}
            value={currentValue}
            onChange={(e) => updateValue(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          {!hideActions && (
            <div className={styles.row}>
              {t.add !== null ? (
                <TooltipTrigger content={t.add} size="sm" placement="top">
                  {addBtn}
                </TooltipTrigger>
              ) : (
                addBtn
              )}
              {renderRight()}
            </div>
          )}
        </div>
      </div>
      {disclaimerNode}
    </div>
  );
});
