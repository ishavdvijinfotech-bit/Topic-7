function Pagination({ page, totalPages, onPageChange, disabled }) {
  return (
    <nav
      className="d-flex justify-content-center align-items-center gap-3 mt-4"
      aria-label="Product pages"
    >
      <button
        className="btn btn-outline-primary"
        type="button"
        disabled={page <= 1 || disabled}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span aria-live="polite">
        Page {page} of {totalPages}
      </span>
      <button
        className="btn btn-outline-primary"
        type="button"
        disabled={page >= totalPages || disabled}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

export default Pagination;