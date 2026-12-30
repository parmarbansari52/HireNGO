export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination" aria-label="Pagination">
      <button type="button" disabled={page === 1} onClick={() => onPageChange(page - 1)}>‹</button>
      {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
        <button
          type="button"
          className={number === page ? 'active' : ''}
          key={number}
          onClick={() => onPageChange(number)}
        >
          {number}
        </button>
      ))}
      <button type="button" disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>›</button>
    </div>
  );
}
