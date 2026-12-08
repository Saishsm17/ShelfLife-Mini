import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "replace-this-secret-before-deployment";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "items.json");
const usersFile = path.join(dataDir, "users.json");


const allowedOrigins = [
  "http://localhost:5173",
  "https://shelllife.netlify.app",
  "https://shelflife.netlify.app"
];

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "[]", "utf8");
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, "[]", "utf8");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2));
const readItems = () => readJson(dataFile);
const writeItems = (items) => writeJson(dataFile, items);
const readUsers = () => readJson(usersFile);
const writeUsers = (users) => writeJson(usersFile, users);

function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

app.get("/api/health", (_req, res) => res.json({ status: "ok", message: "ShelfLife API is running" }));

app.post("/api/auth/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!name || !email || !password) return res.status(400).json({ message: "Please complete all fields." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters." });

    const users = readUsers();
    if (users.some((user) => user.email === email)) return res.status(409).json({ message: "An account with this email already exists." });

    const user = { id: randomUUID(), name, email, passwordHash: await bcrypt.hash(password, 12), createdAt: new Date().toISOString() };
    users.push(user);
    writeUsers(users);
    const token = createToken(user);
    res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    res.status(500).json({ message: "Could not create your account. Please try again." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = readUsers().find((entry) => entry.email === email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    const token = createToken(user);
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch {
    res.status(500).json({ message: "Could not sign in. Please try again." });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  const user = readUsers().find((entry) => entry.id === req.user.id);
  if (!user) return res.status(404).json({ message: "Account not found." });
  res.json({ id: user.id, name: user.name, email: user.email });
});

app.get("/api/items", requireAuth, (req, res) => {
  try {
    res.json(readItems().filter((item) => item.userId === req.user.id)
      .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate)));
  } catch {
    res.status(500).json({ message: "Could not read food items" });
  }
});

app.post("/api/items", requireAuth, (req, res) => {
  const { name, category, quantity, unit, expiryDate } = req.body;
  if (!name?.trim() || !category || !quantity || !expiryDate) {
    return res.status(400).json({ message: "Name, category, quantity and expiry date are required" });
  }
  const items = readItems();
  const item = {
    id: randomUUID(), userId: req.user.id, name: name.trim(), category,
    quantity: Number(quantity), unit: unit || "pcs", expiryDate,
    createdAt: new Date().toISOString()
  };
  items.push(item);
  writeItems(items);
  res.status(201).json(item);
});

app.put("/api/items/:id", requireAuth, (req, res) => {
  const items = readItems();
  const index = items.findIndex((item) => item.id === req.params.id && item.userId === req.user.id);
  if (index === -1) return res.status(404).json({ message: "Food item not found" });
  const { name, category, quantity, unit, expiryDate } = req.body;
  if (!name?.trim() || !category || !quantity || !expiryDate) {
    return res.status(400).json({ message: "Name, category, quantity and expiry date are required" });
  }
  items[index] = { ...items[index], name: name.trim(), category, quantity: Number(quantity), unit: unit || "pcs", expiryDate };
  writeItems(items);
  res.json(items[index]);
});

app.delete("/api/items/:id", requireAuth, (req, res) => {
  const items = readItems();
  const filtered = items.filter((item) => !(item.id === req.params.id && item.userId === req.user.id));
  if (filtered.length === items.length) return res.status(404).json({ message: "Food item not found" });
  writeItems(filtered);
  res.json({ message: "Food item deleted successfully" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`ShelfLife API running on port ${PORT}`);
});
