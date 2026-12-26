let opener: HTMLElement | null = null;

/**
 * Our dialogs open from many places, so Radix cannot know where to send focus afterwards.
 * If one dialog opens another, focus still goes back to the control on the page.
 */
export const returnFocus = {
  onOpenAutoFocus() {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body && !active.closest('[role="dialog"]')) opener = active;
  },
  onCloseAutoFocus(e: Event) {
    e.preventDefault();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  },
};
