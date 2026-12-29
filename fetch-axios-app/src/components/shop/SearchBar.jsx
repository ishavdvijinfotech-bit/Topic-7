function SearchBar({ value, onChange }) {
  return (
    <div>
      <label className="form-label" htmlFor="shop-search">
        Search products
      </label>
      <input
        id="shop-search"
        className="form-control"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search products..."
      />
    </div>
  );
}

export default SearchBar;