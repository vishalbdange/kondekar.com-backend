import express from "express";
import cors from "cors";
import { MongoClient, ObjectId } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "dr_santosh";

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is required in .env");
}

const app = express();
const CORS_ORIGIN = process.env.FRONTEND_ORIGIN || "*";
app.use(cors({
  origin: CORS_ORIGIN,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.options("*", cors());
app.use(express.json());

const client = new MongoClient(MONGODB_URI);
let cardsCollection;

async function start() {
  await client.connect();
  const db = client.db(MONGODB_DB_NAME);
  cardsCollection = db.collection("carousel_cards");

  app.get("/api/cards", async (req, res) => {
    try {
      const cards = await cardsCollection.find().sort({ _id: 1 }).toArray();
      res.json(cards.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest })));
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to fetch cards." });
    }
  });

  app.post("/api/cards", async (req, res) => {
    try {
      const { title, description, buttonText, linkUrl } = req.body;
      const result = await cardsCollection.insertOne({ title, description, buttonText, linkUrl });
      res.status(201).json({ id: result.insertedId.toString(), title, description, buttonText, linkUrl });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to create card." });
    }
  });

  app.put("/api/cards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, buttonText, linkUrl } = req.body;
      const result = await cardsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: { title, description, buttonText, linkUrl } }
      );

      if (result.matchedCount === 0) {
        return res.status(404).json({ message: "Card not found." });
      }

      res.json({ id, title, description, buttonText, linkUrl });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to update card." });
    }
  });

  app.delete("/api/cards/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await cardsCollection.deleteOne({ _id: new ObjectId(id) });

      if (result.deletedCount === 0) {
        return res.status(404).json({ message: "Card not found." });
      }

      res.status(204).send();
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to delete card." });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.listen(PORT, () => {
    console.log(`Backend API running on http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exit(1);
});
