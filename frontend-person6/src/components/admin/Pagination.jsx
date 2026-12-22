export default function Pagination({ page, totalCount, pageSize, onChange }) {
  const totalPages = Math.max(Math.ceil(totalCount / pageSize), 1);
  if (totalCount <= pageSize) return null;

  return (
    <nav className="d-flex justify-content-center align-items-center gap-3 mt-3">
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className="btn btn-outline-secondary btn-sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
