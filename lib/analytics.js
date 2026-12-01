import posthog from 'posthog-js';

// Client only. Initialised once from instrumentation-client.js.
export function initAnalytics() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || posthog.__loaded) return;
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    defaults: '2025-05-24',
    person_profiles: 'identified_only',
  });
}

export const track = (event, properties) => posthog.capture(event, properties);
export const identify = (id, properties) => posthog.identify(id, properties);
export const resetAnalytics = () => posthog.reset();
