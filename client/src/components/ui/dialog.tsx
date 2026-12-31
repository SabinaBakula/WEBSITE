import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";

const ReturnFocusContext = React.createContext<React.RefObject<HTMLElement | null>>({ current: null });

/** Radix supplies modal semantics, focus trapping, scroll locking and dismissal. */
export function Dialog({ open, ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  const returnFocus = React.useRef<HTMLElement | null>(null);
  const wasOpen = React.useRef(false);
  if (open && !wasOpen.current && typeof document !== "undefined") {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  wasOpen.current = Boolean(open);
  return <ReturnFocusContext.Provider value={returnFocus}><DialogPrimitive.Root open={open} {...props} /></ReturnFocusContext.Provider>;
}

export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

export const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className = "", children, onCloseAutoFocus, onEscapeKeyDown, onCompositionStart, onCompositionEnd, ...props }, ref) => {
  const returnFocus = React.useContext(ReturnFocusContext);
  const composing = React.useRef(false);
  const compositionEndedAt = React.useRef(0);
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="dialog-overlay" />
      <DialogPrimitive.Content
        ref={ref}
        aria-modal="true"
        className={`dialog-content ${className}`}
        onCompositionStart={event => { composing.current = true; onCompositionStart?.(event); }}
        onCompositionEnd={event => { composing.current = false; compositionEndedAt.current = Date.now(); onCompositionEnd?.(event); }}
        onEscapeKeyDown={event => {
          if (event.isComposing || composing.current || Date.now() - compositionEndedAt.current < 150) { event.preventDefault(); return; }
          onEscapeKeyDown?.(event);
        }}
        onCloseAutoFocus={event => {
          onCloseAutoFocus?.(event);
          if (!event.defaultPrevented && returnFocus.current?.isConnected) {
            event.preventDefault();
            returnFocus.current.focus();
          }
        }}
        {...props}
      >
        {children}
        <DialogPrimitive.Close className="dialog-close" aria-label="Close dialog"><X size={18} aria-hidden="true" /></DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});
DialogContent.displayName = "DialogContent";
