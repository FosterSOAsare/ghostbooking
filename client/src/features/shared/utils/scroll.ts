/**
 * After a choice in a sticky bar, goes back to the start of what it changes (the bar's parent), or the new content
 * would open as far down as the old one was scrolled. Does nothing if the start is still on screen.
 */
export function backToStart(bar: HTMLElement | null) {
  const section = bar?.parentElement
  if (section && section.getBoundingClientRect().top < 0) section.scrollIntoView()
}
