import { getDashboardPosterOn } from '@/lib/dashboard-poster-switch-api';
import DashboardHome from './home-view';
import PosterHome from './poster-home';

// The dashboard renders only after the signed-in profile loads in the browser (dashboard-shell),
// so this segment has nothing to prerender for instant navigation.
export const instant = false;

/**
 * Home: the poster-style Home while the dashboard_poster switch is on (plan
 * 2026-12-12-dashboard-poster-home), today's Home otherwise. The switch is read on the server for
 * each request, and a failed read is off, so today's Home is what anyone sees when in doubt.
 */
export default async function DashboardPage() {
  return (await getDashboardPosterOn()) ? <PosterHome /> : <DashboardHome />;
}
