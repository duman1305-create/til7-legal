export function keepFocusedWorkspaceLinkVisible(target, gutter = 8) {
  const link = target?.closest?.('.workspace-nav nav a');
  const nav = link?.closest?.('.workspace-nav nav');
  if (!link || !nav || !link.matches(':focus-visible')) return false;

  const navRect = nav.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  const left = navRect.left + gutter;
  const right = navRect.right - gutter;
  const delta = linkRect.left < left
    ? linkRect.left - left
    : linkRect.right > right
      ? linkRect.right - right
      : 0;

  if (!delta) return false;
  const next = nav.scrollLeft + delta;
  if (next === nav.scrollLeft) return false;
  nav.scrollLeft = next;
  return true;
}

export function keepFocusedPageElementVisible(target, gutter = 8) {
  const view = target?.ownerDocument?.defaultView;
  if (!view || !target?.matches?.(':focus-visible')) return false;

  const rect = target.getBoundingClientRect?.();
  if (!rect || rect.height + gutter * 2 > view.innerHeight) return false;

  const bottom = view.innerHeight - gutter;
  const delta = rect.top < gutter
    ? rect.top - gutter
    : rect.bottom > bottom
      ? rect.bottom - bottom
      : 0;

  if (!delta) return false;
  view.scrollBy(0, delta);
  return true;
}

export function focusFirstMobileMenuLinkOnTab(event, {open, fromToggle, firstLink} = {}) {
  if (!open || !fromToggle || event?.key !== 'Tab' || event.shiftKey || !firstLink?.focus) return false;

  event.preventDefault();
  firstLink.focus();
  return true;
}

export function focusRouteHeading(main) {
  const heading = main?.querySelector?.('h1');
  if (!heading?.focus) return false;

  heading.setAttribute('tabindex', '-1');
  heading.focus({preventScroll: true});
  return true;
}
