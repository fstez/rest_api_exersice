// index.js
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Раздаём статику из /public (там будет admin.html)
app.use("/", express.static(path.join(__dirname, "public")));

// Демо-данные
let widgets = [
  { id: 1, name: "Foo", price: 9.99 },
  { id: 2, name: "Bar", price: 19.99 },
  { id: 3, name: "Baz", price: 29.99 },
];

// GET /widgets — список
app.get("/widgets", (req, res) => {
  res.json(widgets);
});

// GET /widgets/:id — один элемент
app.get("/widgets/:id", (req, res) => {
  const id = Number(req.params.id);
  const w = widgets.find((x) => x.id === id);
  if (!w) return res.status(404).json({ error: "Widget not found" });
  res.json(w);
});

// POST /widgets — добавить (только данные)
app.post("/widgets", (req, res) => {
  const { name, price } = req.body;

  if (!name || typeof name !== "string" || name.trim() === "")
    return res
      .status(400)
      .json({ error: 'Field "name" is required (string).' });

  if (price === undefined || isNaN(Number(price)) || Number(price) < 0)
    return res
      .status(400)
      .json({ error: 'Field "price" is required (number ≥ 0).' });

  const newWidget = {
    id: widgets.length + 1,
    name: name.trim(),
    price: Number(price),
  };

  widgets.push(newWidget);
  res.status(201).json(newWidget);
});

// DELETE /widgets/:id — удалить
app.delete("/widgets/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = widgets.findIndex((x) => x.id === id);
  if (idx === -1) return res.status(404).json({ error: "Widget not found" });
  const removed = widgets.splice(idx, 1)[0];
  res.json({ deleted: removed });
});

// (опционально) PUT /widgets/:id — обновить
app.put("/widgets/:id", (req, res) => {
  const id = Number(req.params.id);
  const w = widgets.find((x) => x.id === id);
  if (!w) return res.status(404).json({ error: "Widget not found" });

  const { name, price } = req.body;
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim() === "")
      return res
        .status(400)
        .json({ error: 'Field "name" must be non-empty string.' });
    w.name = name.trim();
  }
  if (price !== undefined) {
    if (isNaN(Number(price)) || Number(price) < 0)
      return res
        .status(400)
        .json({ error: 'Field "price" must be number ≥ 0.' });
    w.price = Number(price);
  }
  res.json(w);
});

// Старт
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
