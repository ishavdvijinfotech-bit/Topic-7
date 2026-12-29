import { Link, Route, Routes } from "react-router-dom";
import App from "./App";
import Navbar from "./components/shop/Navbar";
import ProductList from "./components/shop/ProductList";
import ProductDetails from "./pages/ProductDetails";

function NotFound() {
  return (
    <main className="container py-4">
      <div className="alert alert-warning" role="alert">
        Page not found.
      </div>
      <Link className="btn btn-primary" to="/">
        Go to shop
      </Link>
    </main>
  );
}

function ShopApp() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/examples" element={<App />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default ShopApp;
