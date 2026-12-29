
import express from "express";

const app = express();
const PORT = 5000;

app.use(express.json());

const products = [
  { id: 1, name: "Laptop", price: 50000, category: "electronics" },
  { id: 2, name: "Mobile Phone", price: 20000, category: "electronics" },
  { id: 3, name: "Headphones", price: 3000, category: "accessories" },
  { id: 4, name: "Smart Watch", price: 5000, category: "wearables" },
  { id: 5, name: "iPhone", price: 80000, category: "electronics" },
  { id: 6, name: "Keyboard", price: 1500, category: "accessories" },
];
const notes = [];
let nextNoteId = 1;

app.get("/", (req, res) => {
  res.send("Express Server is Working!");
});

app.get("/api/notes", (req, res) => {
  res.json(notes);
});

app.post("/api/notes", (req, res) => {
  const title =
    typeof req.body?.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body?.description === "string"
      ? req.body.description.trim()
      : "";

  if (!title || !description) {
    return res
      .status(400)
      .json({ error: "Both title and description are required." });
  }

  const note = {
    id: nextNoteId++,
    title,
    description,
    createdAt: new Date().toISOString(),
  };
  notes.unshift(note);
  res.status(201).json(note);
});

app.delete("/api/notes/:id", (req, res) => {
  const noteId = Number(req.params.id);
  if (!Number.isInteger(noteId) || noteId < 1) {
    return res.status(400).json({ error: "Note ID must be a positive integer." });
  }

  const noteIndex = notes.findIndex((note) => note.id === noteId);
  if (noteIndex === -1) {
    return res.status(404).json({ error: "Note not found." });
  }

  const [deletedNote] = notes.splice(noteIndex, 1);
  res.json(deletedNote);
});

// Get all products
app.get("/api/products", (req, res) => {
  res.json(products);
});

app.get("/api/products/categories", (req, res) => {
  const categories = [...new Set(products.map((product) => product.category))];
  res.json(categories.sort());
});

app.get("/api/products/query", (req, res) => {
  const limit = Number(req.query.limit);
  const skip = Number(req.query.skip);
  const category = req.query.category || "all";
  const sortBy = req.query.sortBy || "price";
  const order = req.query.order || "asc";

  if (!Number.isInteger(limit) || limit < 1 || !Number.isInteger(skip) || skip < 0) {
    return res.status(400).json({ error: "limit and skip must be valid integers." });
  }

  if (!["price", "name"].includes(sortBy) || !["asc", "desc"].includes(order)) {
    return res.status(400).json({ error: "Unsupported sorting options." });
  }

  if (
    category !== "all" &&
    !products.some((product) => product.category === category)
  ) {
    return res.status(400).json({ error: "Unknown product category." });
  }

  const filteredProducts =
    category === "all"
      ? products
      : products.filter((product) => product.category === category);
  const direction = order === "asc" ? 1 : -1;
  const sortedProducts = [...filteredProducts].sort((first, second) => {
    const comparison =
      sortBy === "price"
        ? first.price - second.price
        : first.name.localeCompare(second.name);
    return comparison * direction;
  });

  res.json({
    products: sortedProducts.slice(skip, skip + limit),
    total: filteredProducts.length,
  });
});

// Search products
app.get("/products/search", (req, res) => {
  const query = req.query.q || "";

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );

  setTimeout(() => {
    res.json(filteredProducts);
  }, 500);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
