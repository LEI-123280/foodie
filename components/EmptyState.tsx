export default function EmptyState({ hasIngredients }: { hasIngredients: boolean }) {
  return (
    <div className="empty-state">
      <div className="empty-state__emoji">{hasIngredients ? '🔍' : '🥗'}</div>
      <h3 className="empty-state__title font-display">
        {hasIngredients ? 'No recipes found' : 'What ingredients do you have?'}
      </h3>
      <p className="empty-state__desc font-mono">
        {hasIngredients
          ? 'Try adjusting your filters or adding different ingredients from your pantry.'
          : 'Type the items in your fridge above and we will calculate exact recipe matches!'}
      </p>
      <style jsx>{`
        .empty-state {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 64px 24px;
          text-align: center;
          gap: 14px;
          background: var(--bg-raised);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border);
        }
        .empty-state__emoji { font-size: 3rem; margin-bottom: 4px; }
        .empty-state__title {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text);
        }
        .empty-state__desc {
          font-size: 0.85rem;
          color: var(--text-muted);
          max-width: 400px;
          line-height: 1.6;
        }
      `}</style>
    </div>
  )
}
