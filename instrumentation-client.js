import * as Sentry from '@sentry/nextjs';
import { initAnalytics } from '@/lib/analytics';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});

initAnalytics();

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
