import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchProductCategories,
  fetchProductPage,
  shopQueryKeys,
} from "../../services/dummyJson";
import CategoryFilter from "./CategoryFilter";
import Pagination from "./Pagination";
import ProductCard from "./ProductCard";
import SearchBar from "./SearchBar";

const pageSize = 12;

function ProductList() {
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [searchText]);

  const categoriesQuery = useQuery({
    queryKey: shopQueryKeys.categories,
    queryFn: fetchProductCategories,
    staleTime: 5 * 60 * 1000,
  });

  const productsQuery = useQuery({
    queryKey: shopQueryKeys.products({
      page,
      limit: pageSize,
      category,
      search,
    }),
    queryFn: fetchProductPage,
    staleTime: 30000,
    placeholderData: keepPreviousData,
  });

  const products = productsQuery.data?.products ?? [];
  const total = productsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <main className="container py-4">
      <h1 className="h2 mb-4">Shop Products</h1>

      <div className="row g-3 mb-4">
        <div className="col-md-8">
          <SearchBar value={searchText} onChange={setSearchText} />
        </div>
        <div className="col-md-4">
          <CategoryFilter
            categories={categoriesQuery.data ?? []}
            value={category}
            onChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
            isLoading={categoriesQuery.isPending}
          />
          {categoriesQuery.isError && (
            <p className="form-text text-danger" role="alert">
              Could not load categories: {categoriesQuery.error.message}
            </p>
          )}
        </div>
      </div>

      {productsQuery.isPending && (
        <div className="d-flex align-items-center gap-2" role="status">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          <span>Loading products...</span>
        </div>
      )}

      {productsQuery.isFetching && !productsQuery.isPending && (
        <p className="alert alert-info py-2" role="status">
          Updating products...
        </p>
      )}

      {productsQuery.isPlaceholderData && (
        <p className="alert alert-warning py-2" role="status">
          Showing the previous results while this selection loads.
        </p>
      )}

      {productsQuery.isError && (
        <div className="alert alert-danger" role="alert">
          Could not load products: {productsQuery.error.message}
        </div>
      )}

      {!productsQuery.isPending &&
        !productsQuery.isError &&
        !productsQuery.isPlaceholderData &&
        products.length === 0 && (
          <div className="alert alert-secondary" role="status">
            No products found. Try another search or category.
          </div>
        )}

      {products.length > 0 && (
        <>
          <div className="d-flex justify-content-between mb-3">
            <span>{total} products found</span>
            <span>Showing {products.length} per page at most</span>
          </div>
          <div className="row g-3">
            {products.map((product) => (
              <div className="col-12 col-sm-6 col-lg-4 col-xl-3" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        disabled={productsQuery.isPending || productsQuery.isPlaceholderData}
      />
    </main>
  );
}

export default ProductList;
