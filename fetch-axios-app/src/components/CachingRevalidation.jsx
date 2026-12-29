import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";

const productQueryKey = ["products"];

async function fetchProducts() {
  const response = await api.get("/products");
  return response.data;
}

function ProductResults({ staleTime, onRefetchChange }) {
  const {
    data,
    error,
    fetchStatus,
    isError,
    isFetching,
    isPending,
    refetch,
    status,
  } = useQuery({
    queryKey: productQueryKey,
    queryFn: fetchProducts,
    staleTime,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    onRefetchChange(refetch);
    return () => onRefetchChange(null);
  }, [onRefetchChange, refetch]);

  return (
    <>
      <div className="mb-3">
        <p className="mb-1">
          Query status: <strong>{status}</strong>
        </p>
        <p className="mb-1">
          Fetch status: <strong>{fetchStatus}</strong>
        </p>
        <p className="mb-0" role="status">
          {isFetching ? "Fetching products..." : "Not currently fetching"}
        </p>
      </div>

      {isPending && (
        <div className="d-flex align-items-center gap-2 mb-3" role="status">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          <span>Loading products...</span>
        </div>
      )}

      {isError && (
        <div className="alert alert-danger" role="alert">
          {error.message || "Unable to load products."}
        </div>
      )}

      {data && (
        <div className="list-group">
          {data.map((product) => (
            <div
              className="list-group-item d-flex justify-content-between align-items-start gap-3"
              key={product.id}
            >
              <span>{product.title}</span>
              <span className="text-success fw-semibold">${product.price}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function CachingRevalidation() {
  const [staleTime, setStaleTime] = useState(0);
  const [showProducts, setShowProducts] = useState(true);
  const refetchProducts = useRef(null);

  const registerRefetch = useCallback((refetch) => {
    refetchProducts.current = refetch;
  }, []);

  return (
    <section className="container py-4">
      <div className="card">
        <div className="card-body">
          <h2 className="card-title">Caching and Revalidation</h2>
          <p>
            Cached products can be shown immediately. Stale data is revalidated
            in the background when the component mounts.
          </p>

          <div className="row g-3 align-items-end mb-3">
            <div className="col-md-5">
              <label className="form-label" htmlFor="stale-time">
                staleTime
              </label>
              <select
                id="stale-time"
                className="form-select"
                value={staleTime}
                onChange={(event) => setStaleTime(Number(event.target.value))}
              >
                <option value={0}>0 ms</option>
                <option value={60000}>60,000 ms (60 seconds)</option>
              </select>
            </div>
            <div className="col-md-7">
              <p className="mb-0">
                Currently selected staleTime: <strong>{staleTime} ms</strong>
              </p>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 mb-3">
            <button
              className="btn btn-primary"
              type="button"
              disabled={!showProducts}
              onClick={() => {
                if (refetchProducts.current) {
                  void refetchProducts.current();
                }
              }}
            >
              Refresh
            </button>
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => setShowProducts((visible) => !visible)}
            >
              {showProducts ? "Hide Products" : "Show Products"}
            </button>
          </div>

          <p className="small text-body-secondary">
            The query key remains <code>["products"]</code> for both staleTime
            settings. Hide and show the list to observe cache reuse.
          </p>

          {showProducts && (
            <ProductResults
              staleTime={staleTime}
              onRefetchChange={registerRefetch}
            />
          )}
        </div>
      </div>
    </section>
  );
}

export default CachingRevalidation;
