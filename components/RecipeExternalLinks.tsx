// components/RecipeExternalLinks.tsx
'use client'

import { getYouTubeSearchUrl, isValidUrl } from '../lib/RecipeLinks'

interface RecipeExternalLinksProps {
  title: string
  strSource?: string | null
}

export default function RecipeExternalLinks({ title, strSource }: RecipeExternalLinksProps) {
  const youtubeUrl = getYouTubeSearchUrl(title)
  const hasSource = isValidUrl(strSource)

  return (
    <div className="external-links">
      <span className="external-links__label">Explore more</span>

      <div className="external-links__actions">
        {/* YouTube — always shown */}
        <a
          href={youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ext-btn ext-btn--youtube"
          aria-label={`Watch ${title} tutorial on YouTube`}
        >
          <YouTubeIcon />
          <span>Watch on YouTube</span>
          <ExternalArrow />
        </a>

        {/* Source — only if valid URL */}
        {hasSource && (
          <a
            href={strSource ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="ext-btn ext-btn--source"
            aria-label={`View original recipe source for ${title}`}
          >
            <SourceIcon />
            <span>Original Source</span>
            <ExternalArrow />
          </a>
        )}
      </div>

      <style jsx>{`
        .external-links {
          display: flex;
          align-items: center;
          gap: 10px;
          padding-top: 16px;
          border-top: 1px solid var(--border);
          flex-wrap: wrap;
        }

        .external-links__label {
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--brown-light);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .external-links__actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .ext-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 13px;
          border-radius: 99px;
          border: 1.5px solid var(--border);
          background: var(--white);
          font-family: var(--font-body, sans-serif);
          font-size: 0.78rem;
          font-weight: 500;
          color: var(--brown);
          text-decoration: none;
          transition: all 0.18s ease;
          cursor: pointer;
          white-space: nowrap;
        }

        /* The arrow only appears on hover — the "ponytail" trick:
           it stays hidden until you pull attention to the button */
        .ext-btn :global(.ext-arrow) {
          opacity: 0;
          transform: translate(-3px, 3px);
          transition: opacity 0.15s, transform 0.15s;
        }

        .ext-btn:hover :global(.ext-arrow) {
          opacity: 1;
          transform: translate(0, 0);
        }

        .ext-btn--youtube:hover {
          border-color: #FF0000;
          color: #CC0000;
          background: #FFF5F5;
          box-shadow: 0 2px 8px rgba(255,0,0,0.10);
        }

        .ext-btn--source:hover {
          border-color: var(--terra);
          color: var(--terra);
          background: var(--terra-light);
          box-shadow: 0 2px 8px rgba(197,87,42,0.10);
        }
      `}</style>
    </div>
  )
}

/* ── Inline SVG icons — zero external dependencies ── */

function YouTubeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3.01 3.01 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3.01 3.01 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3.01 3.01 0 0 0 2.1 2.1C4.5 20.4 12 20.4 12 20.4s7.5 0 9.4-.5a3.01 3.01 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8zM9.7 15.5V8.5l6.3 3.5-6.3 3.5z"/>
    </svg>
  )
}

function SourceIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  )
}

function ExternalArrow() {
  return (
    <svg
      className="ext-arrow"
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="7" y1="17" x2="17" y2="7"/>
      <polyline points="7 7 17 7 17 17"/>
    </svg>
  )
}