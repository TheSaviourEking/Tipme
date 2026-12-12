/**
 * Whether the poster-style dashboard Home is switched on (the `dashboard_poster` switch), from the
 * API's public /health/release. Anything unreadable is off, so today's Home stays.
 */
export function dashboardPosterOn(release: unknown): boolean {
  return (
    typeof release === 'object' &&
    release !== null &&
    (release as { dashboardPoster?: unknown }).dashboardPoster === true
  );
}
