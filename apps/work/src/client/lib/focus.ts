// Putting the focus from a script on something that is not a control: a heading, the page's main area or a dialog's
// box, so a screen reader starts reading there. A permanent tabindex="-1" on such an element would make a click on its
// plain text put the focus back on it, and the next Tab would then start again from its top instead of from where the
// person clicked. So the element can take the focus only for that moment.

/** What takes the focus by itself (or already has a tabindex, a permanent one or one given here). */
const TAKES_FOCUS = 'a[href], button, input, textarea, select, summary, iframe, [contenteditable="true"], [tabindex]';

/**
 * Focuses `el`. One that cannot take the focus by itself gets tabindex -1 until the focus leaves it or the person
 * presses anywhere (before the press moves the focus, so a click lands where it was made, never on `el`).
 */
export function focusFromScript(el: HTMLElement, options: FocusOptions = { preventScroll: true }) {
  if (el.matches(TAKES_FOCUS)) {
    el.focus(options);
    return;
  }
  el.setAttribute('tabindex', '-1');
  const done = () => {
    el.removeEventListener('blur', done);
    document.removeEventListener('pointerdown', done, true);
    if (el.getAttribute('tabindex') === '-1') el.removeAttribute('tabindex');
  };
  el.addEventListener('blur', done);
  document.addEventListener('pointerdown', done, true);
  el.focus(options);
}

/**
 * The control that Tab (or Shift+Tab) reaches after `from`, a point inside a box (what was pressed or focused last), in
 * the order of the page; null past the last (or before the first). This is what the browser does after a click on plain
 * text, kept inside a dialog that holds Tab.
 */
export function nextControl(controls: ArrayLike<HTMLElement>, from: Node, back: boolean): HTMLElement | null {
  const list = Array.from(controls).filter((el) => el !== from);
  if (back) return list.filter((el) => from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING && !el.contains(from)).pop() ?? null;
  return list.find((el) => from.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) ?? null;
}
