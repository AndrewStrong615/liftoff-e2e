import { withSentryConfig } from '@sentry/nextjs/config';


/** @type {import('next').NextConfig} */
const nextConfig = {};

// Source maps are uploaded only when SENTRY_AUTH_TOKEN is set (in CI), so local builds need no token.
export default withSentryConfig(nextConfig, {
  org: 'liftoff-wi',
  project: 'habit-hub',
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  widenClientFileUpload: true,
});
