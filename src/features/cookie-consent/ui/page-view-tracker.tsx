import { useRouterState } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { trackPageView } from '@/shared/lib/analytics/track';

/** Reports every client-side navigation to Meta Pixel, except the first page (the pixel snippet sends it) and /admin. */
export function PageViewTracker() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) {
      return;
    }
    previous.current = pathname;
    trackPageView();
  }, [pathname]);

  return null;
}
