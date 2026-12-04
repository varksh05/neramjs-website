import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { wordmarkRatio, wordmarkSvg } from '@/lib/wordmark';

export const ogSize = { width: 1200, height: 630 };

const fontDir = join(process.cwd(), 'node_modules/@fontsource/inter/files');
const fonts = Promise.all(
  ([400, 600, 700] as const).map(async (weight) => ({
    name: 'Inter',
    weight,
    style: 'normal' as const,
    data: await readFile(join(fontDir, `inter-latin-${weight}-normal.woff`)),
  })),
);

const wordmark = `data:image/svg+xml;base64,${Buffer.from(wordmarkSvg).toString('base64')}`;
const ORANGE = '#FF6A13';

/** The share image for a page: the நேரம். wordmark, the page title and description, and how to install. */
export async function ogImage({ title, description, eyebrow }: { title: string; description?: string; eyebrow?: string }) {
  const titleSize = title.length > 48 ? 58 : title.length > 28 ? 68 : 80;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: '64px 72px 0',
          background: '#0b0b0c',
          backgroundImage: 'radial-gradient(circle at 100% 0%, rgba(255,106,19,0.28), rgba(255,106,19,0) 55%)',
          color: '#fafafa',
          fontFamily: 'Inter',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={wordmark} width={Math.round(76 * wordmarkRatio)} height={76} alt="" />
          {eyebrow && (
            <div
              style={{
                display: 'flex',
                fontSize: 24,
                fontWeight: 600,
                color: ORANGE,
                border: `2px solid rgba(255,106,19,0.5)`,
                borderRadius: 999,
                padding: '8px 22px',
              }}
            >
              {eyebrow}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', marginTop: 'auto', marginBottom: 'auto' }}>
          <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5 }}>
            {title}
          </div>
          {description && (
            <div
              style={{
                display: 'flex',
                marginTop: 24,
                fontSize: 30,
                lineHeight: 1.4,
                color: '#a1a1aa',
                maxWidth: 1000,
                lineClamp: 3,
              }}
            >
              {description}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 40,
            fontSize: 26,
            color: '#d4d4d8',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', width: 12, height: 12, borderRadius: 999, background: ORANGE }} />
            neramjs-website.vercel.app
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 24,
              fontWeight: 600,
              color: '#fafafa',
              background: '#1c1c1f',
              border: '1px solid #2e2e33',
              borderRadius: 12,
              padding: '10px 20px',
            }}
          >
            npm i neramjs
          </div>
        </div>
        <div style={{ display: 'flex', position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: ORANGE }} />
      </div>
    ),
    { ...ogSize, fonts: await fonts },
  );
}
