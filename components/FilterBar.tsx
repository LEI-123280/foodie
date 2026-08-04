'use client'

import { AREA_FLAG_MAP } from '@/lib/mockData'

export interface Filters {
  maxMissing: number | null
  maxTime: number | null
  maxDifficulty: number | null
  mode: 'all' | 'creative'
  area: string | null
}

interface FilterBarProps {
  filters: Filters
  onChange: (filters: Filters) => void
  totalResults: number
}

const TIME_OPTIONS    = [{ label: '≤ 15 min', value: 15 }, { label: '≤ 30 min', value: 30 }, { label: '≤ 60 min', value: 60 }]
const MISSING_OPTIONS = [{ label: 'Only what I have', value: 0 }, { label: 'Missing up to 1', value: 1 }, { label: 'Missing up to 3', value: 3 }]
const DIFF_OPTIONS    = [{ label: '⭐ Easy', value: 2 }, { label: '⭐⭐⭐ Medium', value: 3 }, { label: 'Any', value: 5 }]

function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button className={`filter-chip${active ? ' filter-chip--active' : ''}`} onClick={onClick}>
      {label}
      <style jsx>{`
        .filter-chip {
          padding: 6px 14px;
          border-radius: 99px;
          border: 1.5px solid var(--border);
          background: var(--white);
          font-family: var(--font-body, sans-serif);
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--brown);
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
        }
        .filter-chip:hover {
          border-color: var(--green-mid);
          color: var(--green);
          background: var(--green-light);
        }
        .filter-chip--active {
          background: var(--green);
          border-color: var(--green);
          color: var(--white);
        }
        .filter-chip--active:hover {
          background: var(--green-mid);
          border-color: var(--green-mid);
          color: var(--white);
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
    filters.area !== null

  const availableAreas = Object.keys(AREA_FLAG_MAP)

  return (
    <div className="filter-bar">
      <div className="filter-bar__inner">
        <span className="filter-bar__count">
          <strong>{totalResults}</strong> recipes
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
            className="filter-select"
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
          <span className="filter-group__label">Missing ingredients:</span>
          {MISSING_OPTIONS.map((opt) => (
            <Chip
              key={opt.value}
              label={opt.label}
              active={filters.maxMissing === opt.value}
              onClick={() => onChange({ ...filters, maxMissing: filters.maxMissing === opt.value ? null : opt.value })}
            />
          ))}
        </div>
        <div className="filter-bar__sep" />

        <div className="filter-group">
          <span className="filter-group__label">Time:</span>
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
          <span className="filter-group__label">Difficulty:</span>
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
            className="filter-clear"
            onClick={() => onChange({ maxMissing: null, maxTime: null, maxDifficulty: null, mode: 'all', area: null })}
          >
            × Clear filters
          </button>
        )}
      </div>

      <style jsx>{`
        .filter-bar { width: 100%; overflow-x: auto; scrollbar-width: none; }
        .filter-bar::-webkit-scrollbar { display: none; }
        .filter-bar__inner {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 4px 0 12px;
          white-space: nowrap;
        }
        .filter-bar__count { font-size: 0.825rem; color: var(--brown); flex-shrink: 0; }
        .filter-bar__count strong { color: var(--green); font-weight: 600; }
        .filter-bar__sep { width: 1px; height: 20px; background: var(--border); flex-shrink: 0; }
        .filter-group { display: flex; align-items: center; gap: 6px; }
        .filter-group__label { font-size: 0.75rem; color: var(--brown-light); font-weight: 500; white-space: nowrap; }
        .filter-select {
          padding: 6px 12px;
          border-radius: 99px;
          border: 1.5px solid var(--border);
          background: var(--white);
          color: var(--brown);
          font-family: var(--font-body, sans-serif);
          font-size: 0.8125rem;
          font-weight: 500;
          cursor: pointer;
          outline: none;
          transition: border-color 0.15s;
        }
        .filter-select:hover {
          border-color: var(--green-mid);
        }
        .filter-clear {
          padding: 5px 12px;
          border: 1.5px dashed var(--terra);
          background: var(--terra-light);
          color: var(--terra);
          border-radius: 99px;
          font-family: var(--font-body, sans-serif);
          font-size: 0.775rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
          flex-shrink: 0;
        }
        .filter-clear:hover { background: var(--terra); color: white; }
      `}</style>
    </div>
  )
}
