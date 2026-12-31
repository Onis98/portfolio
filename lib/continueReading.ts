/**
 * Set in sessionStorage while a case study hands over to the next one (see
 * NextProject). The next page then opens at the very top with no load
 * animation, so the hand-over looks like one continuous page.
 */
export const CONTINUE_KEY = "continue-reading";

export function isContinuing() {
  try {
    return sessionStorage.getItem(CONTINUE_KEY) !== null;
  } catch {
    return false;
  }
}
