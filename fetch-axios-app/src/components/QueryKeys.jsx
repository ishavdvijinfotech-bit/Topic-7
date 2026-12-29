import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const pageSize = 10;
const cacheDuration = 10 * 60 * 1000;

async function fetchCategories({ signal }) {
  const response = await fetch("/api/products/categories", { signal });
  if (!response.ok) {
    throw new Error(`Unable to load categories (HTTP ${response.status}).`);
  }

  const categories = await response.json();
  if (!Array.isArray(categories)) {
    throw new Error("The categories response was not a list.");
  }
  return categories;
}

async function fetchProductPage({ queryKey, signal }) {
  const [, { page, limit, category, sortBy, order }] = queryKey;
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String((page - 1) * limit),
    category,
    sortBy,
    order,
  });
  const response = await fetch(`/api/products/query?${params}`, { signal });
  if (!response.ok) {
    throw new Error(`Unable to load products (HTTP ${response.status}).`);
  }

  const result = await response.json();
  if (!Array.isArray(result.products) || !Number.isInteger(result.total)) {
    throw new Error("The product response has an invalid format.");
  }
  return result;
}

function QueryKeys() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState({ sortBy: "price", order: "asc" });

  const categoriesQuery = useQuery({
    queryKey: ["productCategories"],
    queryFn: ({ signal }) => fetchCategories({ signal }),
    staleTime: 60000,
    gcTime: cacheDuration,
  });

  const productsQuery = useQuery({
    queryKey: [
      "products",
      {
        page,
        limit: pageSize,
        category,
        sortBy: sort.sortBy,
        order: sort.order,
      },
    ],
    queryFn: fetchProductPage,
    staleTime: 60000,
    gcTime: cacheDuration,
    placeholderData: keepPreviousData,
  });

  const products = productsQuery.data?.products ?? [];
  const total = productsQuery.data?.total ?? 0;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <section className="container py-4">
      <div className="card">
        <div className="card-body">
          <h2 className="card-title">Query Keys - Product Pagination</h2>

          <div className="row g-3 mb-3">
            <div className="col-md-6">
              <label className="form-label" htmlFor="product-category">
                Category
              </label>
              <select
                id="product-category"
                className="form-select"
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All Products</option>
                {(categoriesQuery.data ?? []).map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
              {categoriesQuery.isError && (
                <div className="form-text text-danger" role="alert">
                  {categoriesQuery.error.message}
                </div>
              )}
            </div>

            <div className="col-md-6">
              <label className="form-label" htmlFor="product-sort">
                Sort by
              </label>
              <select
                id="product-sort"
                className="form-select"
                value={`${sort.sortBy}-${sort.order}`}
                onChange={(event) => {
                  const [sortBy, order] = event.target.value.split("-");
                  setSort({ sortBy, order });
                  setPage(1);
                }}
              >
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A to Z</option>
                <option value="name-desc">Name: Z to A</option>
              </select>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
            <span>
              Total matching products: <strong>{total}</strong>
            </span>
            <span>
              Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>
          </div>

          {productsQuery.isPlaceholderData && (
            <div className="alert alert-warning" role="status">
              Showing placeholder results from the previous selection while
              this page loads. These are not cached results for the current
              page, filter, and sort.
            </div>
          )}

          {!productsQuery.isPlaceholderData && productsQuery.data && (
            <p className="small text-body-secondary">
              Showing data for the selected page, filter, and sort (from cache
              when available).
            </p>
          )}

          {productsQuery.isPending && (
            <div className="d-flex align-items-center gap-2 mb-3" role="status">
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              <span>Loading products...</span>
            </div>
          )}

          {productsQuery.isFetching && (
            <p className="alert alert-info py-2" role="status">
              Fetching this page in the background...
            </p>
          )}

          {productsQuery.isError && (
            <div className="alert alert-danger" role="alert">
              {productsQuery.error.message}
            </div>
          )}

          {!productsQuery.isPending &&
            !productsQuery.isError &&
            !productsQuery.isPlaceholderData &&
            products.length === 0 && (
              <div className="alert alert-secondary" role="status">
                No products match this category.
              </div>
            )}

          {products.length > 0 && (
            <div className="row g-3 mb-3">
              {products.map((product) => (
                <div className="col-md-6 col-lg-4" key={product.id}>
                  <div className="card h-100">
                    <div className="card-body">
                      <h3 className="h5 card-title">{product.name}</h3>
                      <p className="card-text mb-2">
                        Price: ₹{product.price}
                      </p>
                      <span className="badge text-bg-secondary">
                        {product.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-outline-primary"
              type="button"
              disabled={page === 1 || productsQuery.isPlaceholderData}
              onClick={() => setPage((currentPage) => currentPage - 1)}
            >
              Previous
            </button>
            <button
              className="btn btn-primary"
              type="button"
              disabled={
                productsQuery.isPlaceholderData ||
                page >= totalPages ||
                productsQuery.isPending
              }
              onClick={() => setPage((currentPage) => currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default QueryKeys;
