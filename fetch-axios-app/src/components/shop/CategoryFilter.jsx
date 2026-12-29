function CategoryFilter({ categories, value, onChange, isLoading }) {
  return (
    <div>
      <label className="form-label" htmlFor="shop-category">
        Category
      </label>
      <select
        id="shop-category"
        className="form-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={isLoading}
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option value={category} key={category}>
            {category.replaceAll("-", " ")}
          </option>
        ))}
      </select>
    </div>
  );
}

export default CategoryFilter;
