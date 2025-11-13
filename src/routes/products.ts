import { Router } from "express";
import { getDB } from "../mongo";
import { Product } from "../types";
import { authMiddleware } from "../middlewares/auth";

export const productsRouter = Router();

productsRouter.get("/", async (_, res) => {
  const db = getDB();
  const products = await db.collection<Product>("productos").find().toArray();
  res.status(200).json(products);
});

productsRouter.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, description, price, stock } = req.body;
    if (!name || typeof price !== "number" || typeof stock !== "number")
      return res.status(400).json({ message: "Datos inválidos" });

    const db = getDB();
    const product: Product = { name, description, price, stock, createdAt: new Date() };
    await db.collection<Product>("productos").insertOne(product);
    res.status(201).json(product);
  } catch {
    res.status(500).json({ message: "Error al crear producto" });
  }
});

