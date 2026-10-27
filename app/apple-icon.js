import { ImageResponse } from 'next/og';

export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 220,
          background: '#09090b',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#10b981',
          fontWeight: 900,
          borderRadius: '96px',
          border: '18px solid #10b981',
          letterSpacing: '-8px',
        }}
      >
        HQ
      </div>
    ),
    { ...size }
  );
}
