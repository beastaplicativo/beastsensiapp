import { Router } from "express";
import { db, mediaTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/media/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!id || isNaN(id)) return res.status(400).send("ID inválido");

  const [row] = await db.select().from(mediaTable).where(eq(mediaTable.id, id));
  if (!row) return res.status(404).send("No encontrado");

  const buf = Buffer.from(row.data, "base64");

  res.setHeader("Content-Type", row.mimeType);
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.send(buf);
});

export default router;
