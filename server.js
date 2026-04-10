const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

console.log("🚀 Server starting...");

const app = express();

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());

// ✅ IMPORTANT (serve frontend)
app.use(express.static(path.join(__dirname, "public")));

// ================= DATABASE CONNECTION =================
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Vickey@8434",
  database: "flower_shop"
});

db.connect(err => {
  if (err) {
    console.log("❌ DB Error:", err);
  } else {
    console.log("✅ MySQL Connected");
  }
});

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("🌸 Flower Shop Backend Running Successfully 🚀");
});

// ================= SIGNUP API =================
app.post("/signup", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({ message: "❌ All fields required" });
  }

  const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

  db.query(sql, [name, email, password], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ message: "❌ Signup failed" });
    }

    res.json({ message: "✅ Signup successful 🎉" });
  });
});

// ================= SAVE ORDER =================
app.post("/order", (req, res) => {

  console.log("📦 Incoming Order:", req.body);

  const { name, phone, address, payment, total, cart } = req.body;

  if (!name || !phone || !address || !cart || cart.length === 0) {
    return res.status(400).send("❌ Invalid Order Data");
  }

  const orderSql = `
    INSERT INTO orders (name, phone, address, payment, total)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(orderSql, [name, phone, address, payment, total], (err, result) => {

    if (err) {
      console.log("❌ Order Insert Error:", err);
      return res.status(500).send("Order Error ❌");
    }

    const orderId = result.insertId;

    const itemSql = `
      INSERT INTO order_items (order_id, product_name, price, quantity)
      VALUES ?
    `;

    const values = cart.map(item => [
      orderId,
      item.name,
      item.price,
      item.quantity
    ]);

    db.query(itemSql, [values], (err2) => {

      if (err2) {
        console.log("❌ Item Insert Error:", err2);
        return res.status(500).send("Item Error ❌");
      }

      console.log("✅ Order Saved Successfully");

      res.send("🎉 Order Saved in Database!");
    });
  });
});

// ================= START SERVER =================
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});