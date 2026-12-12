'use client';
import { useEffect, useState } from 'react';
import type { MyTipDetail, MyTipRow } from '@tipme/contracts';
import { isoWeekRange } from '@/lib/iso-week';
import type { LatestNotesRead } from '@/lib/poster-home';
import { apiFetch } from '@/lib/session-client';

export interface WeekNote {
  tipId: string;
  note: string;
  who: string;
  grossMinor: string;
}

const MOST_NOTES = 10;
const MOST_PAGES = 4;

/**
 * Each tip's note, read one by one, in the order given. A note the recipient hid comes back without
 * its text and is skipped, and one that cannot be read (even by a thrown network error) never loses
 * the rest.
 */
async function readNotes(tips: MyTipRow[]): Promise<WeekNote[]> {
  const details = await Promise.all(
    tips.map(async (tip) => {
      try {
        const result = await apiFetch<MyTipDetail>(
          `/v1/me/tips/${encodeURIComponent(tip.tipId)}`,
        );
        if (!result.ok || !result.data.message || result.data.messageHidden)
          return null;
        return {
          tipId: tip.tipId,
          note: result.data.message,
          who: tip.supporterLabel ?? 'Anonymous',
          grossMinor: tip.grossMinor,
        };
      } catch {
        return null;
      }
    }),
  );
  return details.filter((note): note is WeekNote => note !== null);
}

/**
 * The notes supporters left in one week. The report holds only a count, so this reads the
 * recipient's paid tips with a note (newest first, as the list gives them), keeps those of that
 * week, and then reads each one. A note the recipient hid comes back without its text and is skipped.
 * Reading fails quietly: with no notes, the stack is simply not shown.
 */
export async function loadWeekNotes(week: string): Promise<WeekNote[]> {
  const range = isoWeekRange(week);
  if (!range) return [];
  const withNote: MyTipRow[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MOST_PAGES; page += 1) {
    const result: Awaited<
      ReturnType<
        typeof apiFetch<{ items: MyTipRow[]; nextCursor: string | null }>
      >
    > = await apiFetch(
      `/v1/me/tips?status=paid&note=with${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
    );
    if (!result.ok) break;
    let reachedOlder = false;
    for (const tip of result.data.items) {
      const at = new Date(tip.at).getTime();
      if (at < range.start) reachedOlder = true;
      // `hasMessage` is checked again for an API that predates the note filter.
      else if (at < range.end && tip.hasMessage) withNote.push(tip);
    }
    cursor = result.data.nextCursor;
    if (reachedOlder || !cursor || withNote.length >= MOST_NOTES) break;
  }
  return readNotes(withNote.slice(0, MOST_NOTES));
}

export function useWeekNotes(week: string): WeekNote[] | null {
  const [state, setState] = useState<{
    week: string;
    notes: WeekNote[];
  } | null>(null);
  useEffect(() => {
    let current = true;
    loadWeekNotes(week)
      .then((notes) => {
        if (current) setState({ week, notes });
      })
      // Whatever went wrong, the stack settles on "no notes" rather than waiting forever.
      .catch(() => {
        if (current) setState({ week, notes: [] });
      });
    return () => {
      current = false;
    };
  }, [week]);
  return state?.week === week ? state.notes : null;
}

/**
 * The latest notes supporters left, newest first, up to `count` (Home's pile). Reads the first page
 * of paid tips with a note only. `read` with no notes means the person has none; `unshown` means
 * they have some but none could be shown (hidden, or their reads failed); `failed` that the list
 * couldn't be read.
 */
export async function loadLatestNotes(
  count: number,
): Promise<LatestNotesRead<WeekNote>> {
  const result = await apiFetch<{
    items: MyTipRow[];
    nextCursor: string | null;
  }>('/v1/me/tips?status=paid&note=with');
  if (!result.ok) return { state: 'failed' };
  const noted = result.data.items.filter((tip) => tip.hasMessage);
  if (noted.length === 0) return { state: 'read', notes: [] };
  const notes = await readNotes(noted.slice(0, count));
  return notes.length > 0 ? { state: 'read', notes } : { state: 'unshown' };
}

/** Home's latest notes: null while they load. A thrown error counts as a failed read. */
export function useLatestNotes(
  count: number,
): LatestNotesRead<WeekNote> | null {
  const [read, setRead] = useState<LatestNotesRead<WeekNote> | null>(null);
  useEffect(() => {
    let current = true;
    loadLatestNotes(count)
      .then((answer) => {
        if (current) setRead(answer);
      })
      .catch(() => {
        if (current) setRead({ state: 'failed' });
      });
    return () => {
      current = false;
    };
  }, [count]);
  return read;
}
