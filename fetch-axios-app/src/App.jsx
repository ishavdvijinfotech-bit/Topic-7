import { useEffect, useRef, useState } from "react";
import Throttling from "./components/Throttling";
import CachingRevalidation from "./components/CachingRevalidation";
import QueryKeys from "./components/QueryKeys";
import NotesApp from "./components/NotesApp";

function App() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const latestRequestId = useRef(0);

  const getProducts = async () => {
    const requestId = ++latestRequestId.current;

    try {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      if (requestId === latestRequestId.current) {
        setProducts(data);
        setError("");
      }
    } catch (err) {
      if (requestId === latestRequestId.current) {
        setError(err.message);
      }
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      getProducts();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      return undefined;
    }

    const controller = new AbortController();
    const requestId = ++latestRequestId.current;
    let isCurrentRequest = true;

    const timeoutId = setTimeout(async () => {
      try {
        setSearching(true);
        setError("");

        const response = await fetch(
          `/products/search?q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        if (isCurrentRequest && requestId === latestRequestId.current) {
          setProducts(data);
        }
      } catch (err) {
        if (
          isCurrentRequest &&
          requestId === latestRequestId.current &&
          err.name !== "AbortError"
        ) {
          setError(err.message || "Unable to search products.");
        }
      } finally {
        if (isCurrentRequest && requestId === latestRequestId.current) {
          setSearching(false);
        }
      }
    }, 400);

    return () => {
      isCurrentRequest = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [searchQuery]);

  return (
    <>
      <div className="container mt-5">
        <h2 className="mb-4">CORS Practice Project</h2>

        <div className="mb-4">
          <label className="form-label" htmlFor="product-search">
            Search products
          </label>
          <input
            id="product-search"
            className="form-control"
            type="search"
            value={searchQuery}
            onChange={(event) => {
              const value = event.target.value;
              latestRequestId.current += 1;
              setSearching(false);
              setSearchQuery(value);
              if (!value.trim()) {
                getProducts();
              }
            }}
            placeholder="Search by product name"
          />
        </div>

        <button
          className="btn btn-primary mb-4"
          onClick={() => {
            setSearchQuery("");
            setSearching(false);
            getProducts();
          }}
        >
          Load Products
        </button>

        {searching && (
          <p className="alert alert-info" role="status">
            Searching products...
          </p>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="row">
          {products.map((product) => (
            <div className="col-md-4 mb-3" key={product.id}>
              <div className="card p-3">
                <h5>{product.name}</h5>
                <p>Price: ₹{product.price}</p>
              </div>
            </div>
          ))}
        </div>
        {!searching && !error && searchQuery.trim() && products.length === 0 && (
          <p className="alert alert-secondary">No products found.</p>
        )}
      </div>
      <Throttling />
      <CachingRevalidation />
      <QueryKeys />
      <NotesApp />
    </>
  );
}

export default App;