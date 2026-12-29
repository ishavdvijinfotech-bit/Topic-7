import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import {
  fetchProductById,
  shopQueryKeys,
} from "../services/dummyJson";

function ProductDetails() {
  const { id } = useParams();
  const productId = Number(id);
  const validId = Number.isInteger(productId) && productId > 0;

  const productQuery = useQuery({
    queryKey: shopQueryKeys.product(productId),
    queryFn: ({ signal }) => fetchProductById(productId, signal),
    enabled: validId,
    staleTime: 60000,
  });

  if (!validId) {
    return (
      <main className="container py-4">
        <div className="alert alert-danger" role="alert">
          Invalid product ID.
        </div>
        <Link className="btn btn-outline-primary" to="/">
          Back to products
        </Link>
      </main>
    );
  }

  if (productQuery.isPending) {
    return (
      <main className="container py-4">
        <div className="d-flex align-items-center gap-2" role="status">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          <span>Loading product details...</span>
        </div>
      </main>
    );
  }

  if (productQuery.isError) {
    return (
      <main className="container py-4">
        <div className="alert alert-danger" role="alert">
          Could not load product: {productQuery.error.message}
        </div>
        <Link className="btn btn-outline-primary" to="/">
          Back to products
        </Link>
      </main>
    );
  }

  const product = productQuery.data;

  return (
    <main className="container py-4">
      <Link className="btn btn-outline-primary mb-3" to="/">
        Back to products
      </Link>
      <div className="card">
        <div className="row g-0">
          <div className="col-md-5 p-3">
            <img
              className="img-fluid rounded"
              src={product.images?.[0] ?? product.thumbnail}
              alt={product.title}
            />
          </div>
          <div className="col-md-7">
            <div className="card-body">
              <h1 className="h2 card-title">{product.title}</h1>
              <p className="card-text">{product.description}</p>
              <dl className="row">
                <dt className="col-sm-3">Price</dt>
                <dd className="col-sm-9">${product.price.toFixed(2)}</dd>
                <dt className="col-sm-3">Rating</dt>
                <dd className="col-sm-9">{product.rating} / 5</dd>
                <dt className="col-sm-3">Brand</dt>
                <dd className="col-sm-9">{product.brand || "Not specified"}</dd>
                <dt className="col-sm-3">Category</dt>
                <dd className="col-sm-9">{product.category}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
