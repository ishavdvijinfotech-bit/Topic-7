import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar navbar-expand bg-dark navbar-dark">
      <div className="container">
        <Link className="navbar-brand fw-semibold" to="/">
          Live Shop
        </Link>
        <div className="navbar-nav ms-auto">
          <Link className="nav-link" to="/">
            Products
          </Link>
          <Link className="nav-link" to="/examples">
            Examples
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
