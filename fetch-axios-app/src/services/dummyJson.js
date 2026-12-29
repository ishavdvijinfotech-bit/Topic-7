const API_BASE_URL = "https://dummyjson.com";

export const shopQueryKeys = {
  products: (filters) => ["shopProducts", filters],
  categories: ["shopCategories"],
  product: (id) => ["shopProduct", id],
};

async function requestJson(path, signal) {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}.`
    );
  }

  return data;
}

export async function fetchProductPage({ queryKey, signal }) {
  const [, { page, limit, category, search }] = queryKey;
  const skip = (page - 1) * limit;
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  });

  if (category && search) {
    // DummyJSON doesn't combine category and search filters in one endpoint.
    const result = await requestJson(
      `/products/category/${encodeURIComponent(category)}?limit=0`,
      signal
    );
    const filteredProducts = result.products.filter((product) => {
      const searchableText = `${product.title} ${product.description}`;
      return searchableText.toLowerCase().includes(search.toLowerCase());
    });

    return {
      products: filteredProducts.slice(skip, skip + limit),
      total: filteredProducts.length,
      skip,
      limit,
    };
  }

  if (category) {
    return requestJson(
      `/products/category/${encodeURIComponent(category)}?${params}`,
      signal
    );
  }

  if (search) {
    params.set("q", search);
    return requestJson(`/products/search?${params}`, signal);
  }

  return requestJson(`/products?${params}`, signal);
}

export function fetchProductCategories({ signal }) {
  return requestJson("/products/category-list", signal);
}

export function fetchProductById(id, signal) {
  return requestJson(`/products/${encodeURIComponent(id)}`, signal);
}
