/**
 * Whether the music is playing, shared between the play/pause button
 * (SoundToggle) and the name-tag cursor (Cursor), which reads "Play sound"
 * until the music starts.
 */

let playing = false;
const listeners = new Set<() => void>();

export const soundState = {
  get: () => playing,
  /** Server render: the music is never playing. */
  getServer: () => false,
  set(next: boolean) {
    if (next === playing) return;
    playing = next;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
