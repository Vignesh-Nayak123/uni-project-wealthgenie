/* Decorative desktop optical response on actual navigation/account actions.
 * No state or pointer target is changed. One pending frame coalesces physical
 * pointer events; no frame is scheduled once input stops. */
const active = new WeakMap();
let media;
function allowed(event) {
  if (typeof window === 'undefined' || event.pointerType !== 'mouse' || typeof window.matchMedia !== 'function') return false;
  media ||= {
    desktop: window.matchMedia('(min-width: 1280px) and (hover: hover) and (pointer: fine)'),
    motion: window.matchMedia('(prefers-reduced-motion: reduce)'),
    transparency: window.matchMedia('(prefers-reduced-transparency: reduce)'),
    forced: window.matchMedia('(forced-colors: active)'),
  };
  return media.desktop.matches && !media.motion.matches && !media.transparency.matches && !media.forced.matches;
}

export function clearShellOptic(element) {
  if (!element) return;
  const state = active.get(element);
  if (!state && !element.hasAttribute('data-wg-optic-active')) return;
  if (state?.frame !== undefined && state.frame !== null) cancelAnimationFrame(state.frame);
  if (state?.reset) {
    window.removeEventListener('resize', state.reset);
    window.removeEventListener('blur', state.reset);
    document.removeEventListener('scroll', state.reset, true);
    Object.values(media || {}).forEach(query => query.removeEventListener?.('change', state.reset));
  }
  active.delete(element);
  element.removeAttribute('data-wg-optic-active');
  element.style.removeProperty('--wg-optic-x');
  element.style.removeProperty('--wg-optic-y');
}

export function moveShellOptic(event) {
  const element = event.currentTarget;
  if (!allowed(event)) {
    if (active.has(element)) clearShellOptic(element);
    return;
  }
  let state = active.get(element);
  if (!state) {
    const rect = element.getBoundingClientRect(); // measured only on entry
    if (!rect.width || !rect.height) return;
    const reset = () => clearShellOptic(element);
    state = { rect, x: '', y: '', pendingX: '', pendingY: '', frame: null, reset };
    active.set(element, state);
    // A stationary pointer can outlast layout or preference changes.
    // Clear the decorative light rather than retaining stale coordinates.
    window.addEventListener('resize', reset, { passive: true });
    window.addEventListener('blur', reset);
    document.addEventListener('scroll', reset, { capture: true, passive: true });
    Object.values(media).forEach(query => query.addEventListener?.('change', reset));
  }
  // Bound the highlight to this genuine control, even at its edges.
  const x = Math.max(0, Math.min(100, (event.clientX - state.rect.left) / state.rect.width * 100));
  const y = Math.max(0, Math.min(100, (event.clientY - state.rect.top) / state.rect.height * 100));
  state.pendingX = `${Math.round(x * 10) / 10}%`;
  state.pendingY = `${Math.round(y * 10) / 10}%`;
  if (state.frame !== null) return;
  state.frame = requestAnimationFrame(() => {
    state.frame = null;
    if (!element.isConnected || active.get(element) !== state || media.motion.matches || media.transparency.matches || media.forced.matches || !media.desktop.matches) {
      clearShellOptic(element);
      return;
    }
    if (state.pendingX !== state.x) {
      element.style.setProperty('--wg-optic-x', state.pendingX);
      state.x = state.pendingX;
    }
    if (state.pendingY !== state.y) {
      element.style.setProperty('--wg-optic-y', state.pendingY);
      state.y = state.pendingY;
    }
    if (element.dataset.wgOpticActive !== 'true') element.dataset.wgOpticActive = 'true';
  });
}

export function leaveShellOptic(event) {
  clearShellOptic(event.currentTarget);
}
