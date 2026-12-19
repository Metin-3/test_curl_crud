const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

function readItems() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, "[]\n", "utf8");
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (error) {
    console.error("Could not read data.json:", error.message);
    return [];
  }
}

function writeItems(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2) + "\n", "utf8");
}

function validateItem(body, partial = false) {
  const errors = [];
  if (!partial || body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim().length < 2) {
      errors.push("name must be a string with at least 2 characters");
    }
  }
  if (!partial || body.description !== undefined) {
    if (typeof body.description !== "string") {
      errors.push("description must be a string");
    }
  }
  if (!partial || body.price !== undefined) {
    if (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0) {
      errors.push("price must be a non-negative number");
    }
  }
  return errors;
}

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "crud-curl-lab" });
});

// READ all items. Optional: ?q=filter
app.get("/api/items", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.toLowerCase() : "";
  const items = readItems();
  const filtered = q
    ? items.filter((item) =>
        `${item.name} ${item.description}`.toLowerCase().includes(q)
      )
    : items;
  res.json({ count: filtered.length, items: filtered });
});

// READ one item
app.get("/api/items/:id", (req, res) => {
  const item = readItems().find((entry) => entry.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.json(item);
});

// CREATE
app.post("/api/items", (req, res) => {
  if (!req.is("application/json")) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const errors = validateItem(req.body);
  if (errors.length) return res.status(400).json({ error: "Validation failed", details: errors });

  const items = readItems();
  const now = new Date().toISOString();
  const item = {
    id: crypto.randomUUID(),
    name: req.body.name.trim(),
    description: req.body.description.trim(),
    price: req.body.price,
    createdAt: now,
    updatedAt: now
  };
  items.push(item);
  writeItems(items);
  res.status(201).location(`/api/items/${item.id}`).json(item);
});

// REPLACE (all editable fields)
app.put("/api/items/:id", (req, res) => {
  if (!req.is("application/json")) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const errors = validateItem(req.body);
  if (errors.length) return res.status(400).json({ error: "Validation failed", details: errors });

  const items = readItems();
  const index = items.findIndex((entry) => entry.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Item not found" });

  const updated = {
    ...items[index],
    name: req.body.name.trim(),
    description: req.body.description.trim(),
    price: req.body.price,
    updatedAt: new Date().toISOString()
  };
  items[index] = updated;
  writeItems(items);
  res.json(updated);
});

// PARTIAL UPDATE
app.patch("/api/items/:id", (req, res) => {
  if (!req.is("application/json")) {
    return res.status(415).json({ error: "Content-Type must be application/json" });
  }
  const errors = validateItem(req.body, true);
  if (errors.length) return res.status(400).json({ error: "Validation failed", details: errors });

  const items = readItems();
  const index = items.findIndex((entry) => entry.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Item not found" });

  const current = items[index];
  const updated = {
    ...current,
    ...(req.body.name !== undefined ? { name: req.body.name.trim() } : {}),
    ...(req.body.description !== undefined ? { description: req.body.description.trim() } : {}),
    ...(req.body.price !== undefined ? { price: req.body.price } : {}),
    updatedAt: new Date().toISOString()
  };
  items[index] = updated;
  writeItems(items);
  res.json(updated);
});

// DELETE
app.delete("/api/items/:id", (req, res) => {
  const items = readItems();
  const index = items.findIndex((entry) => entry.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Item not found" });
  const [deleted] = items.splice(index, 1);
  writeItems(items);
  res.json({ message: "Item deleted", item: deleted });
});

// Consistent JSON error for malformed JSON and unknown API routes
app.use("/api", (req, res) => res.status(404).json({ error: "API route not found" }));
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => console.log(`CRUD lab listening on port ${PORT}`));
