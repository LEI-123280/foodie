'use client'

import { AREA_FLAG_MAP } from '@/lib/mockData'

export interface Filters {
  maxMissing: number | null
  maxTime: number | null
  maxDifficulty: number | null
  mode: 'all' | 'creative'
  area: string | null
  strictMatch: boolean
}

interface FilterBarProps {
  filters: Filters
  onChange: (filters: Filters) => void
  totalResults: number
}

const TIME_OPTIONS    = [{ label: '≤ 15 min', value: 15 }, { label: '≤ 30 min', value: 30 }, { label: '≤ 60 min', value: 60 }]
const MISSING_OPTIONS = [{ label: 'Only what I have', value: 0 }, { label: 'Missing ≤ 1', value: 1 }, { label: 'Missing ≤ 3', value: 3 }]
const DIFF_OPTIONS    = [{ label: '⭐ Easy', value: 2 }, { label: '⭐⭐⭐ Medium', value: 3 }, { label: 'Any', value: 5 }]

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={`filter-chip${active ? ' filter-chip--active' : ''}`} onClick={onClick}>
      {label}
      <style jsx>{`
        .filter-chip {
          padding: 7px 16px;
          border-radius: 99px;
          border: 1px solid #3A3A3A;
          background: #252525;
          font-family: var(--font-body, sans-serif);
          font-size: 0.8125rem;
          font-weight: 500;
          color: #F5F0E8;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .filter-chip:hover {
          border-color: #A3B59D;
          background: #2E2E2E;
          color: #FFFFFF;
        }
        .filter-chip--active {
          background: #2A4A1E;
          border-color: #4A6246;
          color: #FFFFFF;
          font-weight: 700;
        }
        .filter-chip--active:hover {
          background: #3A523D;
          border-color: #5C7A58;
          color: #FFFFFF;
        }
      `}</style>
    </button>
  )
}

export default function FilterBar({ filters, onChange, totalResults }: FilterBarProps) {
  const hasActive =
    filters.maxMissing !== null ||
    filters.maxTime !== null ||
    filters.maxDifficulty !== null ||
    filters.mode === 'creative' ||
    filters.area !== null ||
    filters.strictMatch === true

  const availableAreas = Object.keys(AREA_FLAG_MAP)

  return (
    <div className="filter-bar">
      <div className="filter-bar__inner">
        <span className="filter-bar__count font-mono">
          <strong>{totalResults}</strong> recipes found
        </span>
        <div className="filter-bar__sep" />

        <div className="filter-group">
          <Chip label="🍳 All" active={filters.mode === 'all'} onClick={() => onChange({ ...filters, mode: 'all' })} />
          <Chip
            label="✨ Creative Chef"
            active={filters.mode === 'creative'}
            onClick={() => onChange({ ...filters, mode: filters.mode === 'creative' ? 'all' : 'creative' })}
          />
        </div>
        <div className="filter-bar__sep" />

        <div className="filter-group">
          <select 
            value={filters.area || ''}
            onChange={(e) => onChange({ ...filters, area: e.target.value === '' ? null : e.target.value })}
            className="filter-select font-mono"
          >
            <option value="">🌍 All Regions</option>
            {availableAreas.map(area => (
              <option key={area} value={area}>
                {AREA_FLAG_MAP[area]} {area}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-bar__sep" />

        <div className="filter-group">
          <span className="filter-group__label font-mono">MATCH:</span>
          <Chip
            label="🎯 All Ingredients"
            active={filters.strictMatch === true}
            onClick={() => onChange({ ...filters, strictMatch: !filters.strictMatch, maxMissing: !filters.strictMatch ? null : filters.maxMissing })}
          />
        </div>
        <div className="filter-bar__sep" />

        <div className="filter-group">
          <span className="filter-group__label font-mono">MISSING:</span>
          {MISSING_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              active={filters.maxMissing === opt.value}
              onClick={() => onChange({ ...filters, maxMissing: filters.maxMissing === opt.value ? null : opt.value, strictMatch: false })}
            />
          ))}
        </div>
        <div className="filter-bar__sep" />

        <div className="filter-group">
          <span className="filter-group__label font-mono">TIME:</span>
          {TIME_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              active={filters.maxTime === opt.value}
              onClick={() => onChange({ ...filters, maxTime: filters.maxTime === opt.value ? null : opt.value })}
            />
          ))}
        </div>
        <div className="filter-bar__sep" />

        <div className="filter-group">
          <span className="filter-group__label font-mono">DIFFICULTY:</span>
          {DIFF_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              active={filters.maxDifficulty === opt.value}
              onClick={() => onChange({ ...filters, maxDifficulty: filters.maxDifficulty === opt.value ? null : opt.value })}
            />
          ))}
        </div>

        {hasActive && (
          <button
            className="filter-clear font-mono"
            onClick={() => onChange({ maxMissing: null, maxTime: null, maxDifficulty: null, mode: 'all', area: null, strictMatch: false })}
          >
            × CLEAR ALL
          </button>
        )}
      </div>

      <style jsx>{`
        .filter-bar { width: 100%; overflow-x: auto; scrollbar-width: none; }
        .filter-bar::-webkit-scrollbar { display: none; }
        .filter-bar__inner {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 0 16px;
          white-space: nowrap;
        }
        .filter-bar__count { font-size: 0.8rem; color: #9A9080; flex-shrink: 0; text-transform: uppercase; letter-spacing: 0.05em; }
        .filter-bar__count strong { color: #A3B59D; font-weight: 700; }
        .filter-bar__sep { width: 1px; height: 22px; background: #3A3A3A; flex-shrink: 0; }
        .filter-group { display: flex; align-items: center; gap: 8px; }
        .filter-group__label { font-size: 0.72rem; color: #9A9080; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
        .filter-select {
          padding: 7px 14px;
          border-radius: 99px;
          border: 1px solid #3A3A3A;
          background: #252525;
          color: #F5F0E8;
          font-family: var(--font-mono, monospace);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          outline: none;
          transition: all 0.2s ease;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .filter-select:hover {
          border-color: #A3B59D;
        }
        .filter-clear {
          padding: 6px 14px;
          border: 1px dashed #D4943A;
          background: rgba(212,148,58,0.12);
          color: #D4943A;
          border-radius: 99px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
          flex-shrink: 0;
        }
        .filter-clear:hover { background: #D4943A; color: #141414; }
      `}</style>
    </div>
  )
}
