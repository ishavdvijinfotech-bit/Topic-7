import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  fetchProductById,
  shopQueryKeys,
} from "../../services/dummyJson";

function ProductCard({ product }) {
  const queryClient = useQueryClient();

  const prefetchDetails = () => {
    void queryClient.prefetchQuery({
      queryKey: shopQueryKeys.product(product.id),
      queryFn: ({ signal }) => fetchProductById(product.id, signal),
      staleTime: 60000,
    });
  };

  return (
    <div
      className="card h-100"
      onMouseEnter={prefetchDetails}
    >
      <Link
        className="text-decoration-none text-reset"
        to={`/products/${product.id}`}
        onFocus={prefetchDetails}
      >
        <img
          className="card-img-top img-fluid"
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
        />
        <div className="card-body">
          <h2 className="h5 card-title">{product.title}</h2>
          <p className="card-text text-body-secondary">{product.category}</p>
          <p className="card-text fw-semibold mb-0">${product.price.toFixed(2)}</p>
        </div>
      </Link>
    </div>
  );
}

export default ProductCard;
