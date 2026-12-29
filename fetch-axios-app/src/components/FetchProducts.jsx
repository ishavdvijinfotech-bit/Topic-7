import { useEffect, useState } from "react";

function FetchProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://fakestoreapi.com/products"
        );

        if (!response.ok) {
          throw new Error("HTTP Error: Unable to load products");
        }

        const data = await response.json();
        setProducts(data);
      } catch (err) {
        if (!navigator.onLine) {
          setError("You are offline. Check your internet connection.");
        } else {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        setLoading(false);
      }
    };

    getProducts();
  }, []);

  if (loading) {
    return <p className="alert alert-info">Loading products...</p>;
  }

  if (error) {
    return <p className="alert alert-danger">{error}</p>;
  }

  return (
    <div className="row">
      {products.map((product) => (
        <div className="col-md-4 mb-4" key={product.id}>
          <div className="card h-100 p-3">
            <img
              src={product.image}
              className="card-img-top"
              style={{ height: "180px", objectFit: "contain" }}
              alt={product.title}
            />

            <div className="card-body">
              <h6>{product.title}</h6>
              <p className="text-success fw-bold">${product.price}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default FetchProducts;