import { createHash } from 'node:crypto';
import { PostHog } from 'posthog-node';

// Server only. Sends one event and waits for it, so it is not lost when the serverless function freezes.
// A no-op when NEXT_PUBLIC_POSTHOG_KEY is not set. The same event id always maps to the same PostHog uuid,
// so a retried or duplicate webhook cannot record the event twice.
export async function trackServer(distinctId, event, properties, eventId) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;
  const client = new PostHog(key, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    flushAt: 1,
    flushInterval: 0,
  });
  try {
    const hex = createHash('sha256').update(`${event}:${eventId}`).digest('hex');
    const uuid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
    client.capture({ distinctId, event, properties, uuid });
  } finally {
    await client.shutdown();
  }
}
