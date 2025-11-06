import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// =======================
// Koneksi ke Supabase
// =======================
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// =======================
// Route Tes
// =======================
app.get("/", (req, res) => {
  res.send("✅ Backend Kalkulator IPK & Progres Akademik berjalan!");
});

// =======================
// Route GET semua grades
// =======================
app.get("/api/grades", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM public.grades ORDER BY id"
    );
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// Route POST tambah grade
// =======================
app.post("/api/grades", async (req, res) => {
  const { nim, nama, nilai } = req.body;
  if (!nim || !nama || nilai === undefined) {
    return res.status(400).json({ message: "Semua field harus diisi" });
  }

  try {
    const { rows } = await pool.query(
      "INSERT INTO public.grades (nim, nama, nilai) VALUES ($1, $2, $3) RETURNING *",
      [nim, nama, nilai]
    );
    res
      .status(201)
      .json({ message: "Data berhasil ditambahkan", data: rows[0] });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// Route PUT update grade
// =======================
app.put("/api/grades/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const { nim, nama, nilai } = req.body;

  try {
    const result = await pool.query(
      "UPDATE public.grades SET nim = COALESCE($1, nim), nama = COALESCE($2, nama), nilai = COALESCE($3, nilai) WHERE id = $4 RETURNING *",
      [nim, nama, nilai, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }

    res.json({
      message: `Data ID ${id} berhasil diupdate`,
      data: result.rows[0],
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// Route DELETE grade
// =======================
app.delete("/api/grades/:id", async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    const result = await pool.query(
      "DELETE FROM public.grades WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Data tidak ditemukan" });
    }

    res.json({
      message: `Data ID ${id} berhasil dihapus`,
      data: result.rows[0],
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// =======================
// Jalankan server
// =======================
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});
