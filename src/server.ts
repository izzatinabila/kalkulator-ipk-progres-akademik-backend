import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json()); // Untuk membaca JSON dari body

// Simulasi database sementara (array)
let grades: { id: number; nim: string; nama: string; nilai: number }[] = [];
let nextId = 1;

// =======================
// Route Tes
// =======================
app.get("/", (req, res) => {
  res.send("✅ Backend Kalkulator IPK & Progres Akademik berjalan!");
});

// =======================
// Route GET semua grades
// =======================
app.get("/api/grades", (req, res) => {
  res.json(grades);
});

// =======================
// Route POST tambah grade
// =======================
app.post("/api/grades", (req, res) => {
  const { nim, nama, nilai } = req.body;
  if (!nim || !nama || nilai === undefined) {
    return res.status(400).json({ message: "Semua field harus diisi" });
  }

  const newGrade = { id: nextId++, nim, nama, nilai };
  grades.push(newGrade);
  res.status(201).json({
    message: "Data berhasil ditambahkan",
    data: newGrade,
  });
});

// =======================
// Route PUT update grade
// =======================
app.put("/api/grades/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { nim, nama, nilai } = req.body;

  const grade = grades.find((g) => g.id === id);
  if (!grade) {
    return res.status(404).json({ message: "Data tidak ditemukan" });
  }

  grade.nim = nim || grade.nim;
  grade.nama = nama || grade.nama;
  grade.nilai = nilai !== undefined ? nilai : grade.nilai;

  res.json({
    message: `Data ID ${id} berhasil diupdate`,
    data: grade,
  });
});

// =======================
// Route DELETE grade
// =======================
app.delete("/api/grades/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const index = grades.findIndex((g) => g.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Data tidak ditemukan" });
  }

  const deleted = grades.splice(index, 1);
  res.json({
    message: `Data ID ${id} berhasil dihapus`,
    data: deleted[0],
  });
});

// =======================
// Jalankan server
// =======================
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});
