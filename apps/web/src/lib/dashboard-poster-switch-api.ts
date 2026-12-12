import { connection } from 'next/server';
import { dashboardPosterOn } from './dashboard-poster-switch';
import { API_ORIGIN } from './profiles-api';

/**
 * Asks the API whether the poster-style dashboard Home is on, at request time (never at build,
 * where there is no API). Not cached, so a switch turned off takes effect at once. A failed read is
 * off, which keeps today's Home.
 */
export async function getDashboardPosterOn(): Promise<boolean> {
  await connection();
  try {
    const response = await fetch(`${API_ORIGIN}/health/release`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return false;
    return dashboardPosterOn(
      ((await response.json()) as { data?: unknown }).data,
    );
  } catch {
    return false;
  }
}
