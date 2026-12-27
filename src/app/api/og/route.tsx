import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const title = searchParams.get('title') || 'Caroline Damaris Donkor';
  const author = searchParams.get('author') || 'Caroline Damaris Donkor';
  const kind = searchParams.get('kind') || '';

  const displayTitle = title.length > 82 ? `${title.slice(0, 82)}…` : title;

  const response = new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          backgroundColor: '#FAF8F2',
          border: '3px solid #BEC5A4',
          padding: '64px 72px',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '20px',
            textTransform: 'uppercase',
            letterSpacing: '0.14em',
            color: '#4F5A33',
            fontWeight: 600,
          }}
        >
          {kind ? `${kind} · ${author}` : author}
        </div>

        <div
          style={{
            display: 'flex',
            fontSize: '56px',
            lineHeight: 1.18,
            color: '#232720',
            fontWeight: 400,
            maxWidth: '940px',
          }}
        >
          {displayTitle}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            fontSize: '22px',
            fontStyle: 'italic',
            color: '#5B6154',
          }}
        >
          I give the unsaid a language of its own.
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );

  // Aggressive CDN caching so WhatsApp/X/LinkedIn crawlers get instant responses under any network
  response.headers.set(
    'Cache-Control',
    'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000'
  );
  return response;
}
