import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getDB } from "../mongo";
import { User } from "../types";
import { isValidEmail } from "../utils/validators";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ message: "Campos requeridos" });
    if (!isValidEmail(email))
      return res.status(400).json({ message: "Email inválido" });

    const db = getDB();
    const users = db.collection<User>("users");

    const existing = await users.findOne({ $or: [{ username }, { email }] });
    if (existing)
      return res.status(409).json({ message: "Usuario o email ya registrado" });

    const passwordHash = await bcrypt.hash(password, 10);
    await users.insertOne({ username, email, passwordHash, createdAt: new Date() });
    res.status(201).json({ message: "User created" });
  } catch {
    res.status(500).json({ message: "Error interno" });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Campos requeridos" });

    const db = getDB();
    const users = db.collection<User>("users");
    const user = await users.findOne({ email });
    if (!user) return res.status(401).json({ message: "Credenciales inválidas" });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ message: "Credenciales inválidas" });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, { expiresIn: "1h" });
    res.status(200).json({ token });
  } catch {
    res.status(500).json({ message: "Error interno" });
  }
});
