import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  currentPage,
  totalItems,
  itemsPerPage,
  onPageChange,
  itemLabel = 'items',
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = totalItems === 0 ? 0 : (safePage - 1) * itemsPerPage + 1;
  const end = Math.min(safePage * itemsPerPage, totalItems);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (num) => num === 1 || num === totalPages || Math.abs(num - safePage) <= 2
  );

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        padding: '0.85rem 1rem',
        borderTop: '1px solid var(--border-color)',
      }}
    >
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        Showing {start} to {end} of {totalItems.toLocaleString()} {itemLabel}
      </div>

      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          <ChevronLeft size={15} />
          <span>Prev</span>
        </button>

        {pageNumbers.map((num, idx) => {
          const prev = pageNumbers[idx - 1];
          const showEllipsis = prev && num - prev > 1;
          const isActive = num === safePage;
          return (
            <React.Fragment key={num}>
              {showEllipsis && (
                <span style={{ padding: '0 4px', color: 'var(--text-muted)', fontSize: '0.82rem' }}>...</span>
              )}
              <button
                type="button"
                className={`btn btn-sm ${isActive ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => onPageChange(num)}
                style={{ minWidth: '32px', padding: '0.3rem 0.55rem', fontWeight: isActive ? 700 : 500 }}
              >
                {num}
              </button>
            </React.Fragment>
          );
        })}

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
};
