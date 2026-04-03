export default function EmptyState({ hasIngredients }: { hasIngredients: boolean }) {
  return (
    <div className="empty-state">
      <div className="empty-state__emoji">{hasIngredients ? '🔍' : '🥦'}</div>
      <h3 className="empty-state__title">
        {hasIngredients ? 'Nenhuma receita encontrada' : 'Que ingredientes tens disponíveis?'}
      </h3>
      <p className="empty-state__desc">
        {hasIngredients
          ? 'Tenta ajustar os filtros ou adicionar mais ingredientes.'
          : 'Adiciona o que tens no frigorífico e encontramos uma receita para ti!'}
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
          gap: 12px;
        }
        .empty-state__emoji { font-size: 3rem; margin-bottom: 4px; }
        .empty-state__title {
          font-family: var(--font-display, serif);
          font-size: 1.3rem;
          font-weight: 600;
          color: var(--green);
        }
        .empty-state__desc {
          font-size: 0.9rem;
          color: var(--brown);
          max-width: 320px;
          line-height: 1.6;
        }
      `}</style>
    </div>
  )
}
