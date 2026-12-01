import { ImageResponse } from 'next/og';

export const alt = 'Habit Hub: keep the habits that matter';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#4f46e5', color: '#fff' }}>
        <div style={{ fontSize: 40, fontWeight: 700, opacity: 0.9 }}>Habit Hub</div>
        <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, marginTop: 24 }}>Keep the habits that matter.</div>
        <div style={{ fontSize: 36, marginTop: 28, opacity: 0.9 }}>Daily check-ins. Streaks you won't want to break.</div>
      </div>
    ),
    size,
  );
}
