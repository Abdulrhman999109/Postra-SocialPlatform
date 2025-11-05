let onUnauthorizedHandler: null | (() => void) = null;

export function registerOnUnauthorized(cb: () => void) {
  onUnauthorizedHandler = cb;
}

export function triggerUnauthorized() {
  if (onUnauthorizedHandler) {
    onUnauthorizedHandler();
  }
}
