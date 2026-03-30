const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");
 
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
 
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "P@ssw0rd",
  database: "movie",
});
 
db.connect((err) => {
  if (err) { console.log("DB connection error:", err); }
  else { console.log("MySQL connected..."); }
});
 
// LOGIN
app.post("/login", (req, res) => {
  const { userName, password } = req.body;
  const sql = "SELECT * FROM users WHERE userName=? AND Pass=?";
  db.query(sql, [userName, password], (err, result) => {
    if (err) return res.status(500).json({ success: false });
    if (result.length > 0) {
      res.json({ success: true, role: result[0].role });
    } else {
      res.json({ success: false });
    }
  });
});
 
// ═══════════════════════════════
//  MOVIES CRUD
// ═══════════════════════════════
app.get("/movies", (req, res) => {
  db.query("SELECT movieID, title, year1, director FROM Movie", (err, result) => {
    if (err) return res.status(500).json({ error: "DB алдаа" });
    res.json(result.map(m => ({ id: m.movieID, name: m.title, year: m.year1, producer: m.director })));
  });
});
 
app.post("/movies", (req, res) => {
  const { id, name, year, producer } = req.body;
  db.query("INSERT INTO Movie VALUES (?, ?, ?, ?)", [id, name, year || null, producer || null], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.put("/movies/:id", (req, res) => {
  const { name, year, producer } = req.body;
  db.query("UPDATE Movie SET title=?, year1=?, director=? WHERE movieID=?",
    [name, year || null, producer || null, req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/movies/:id", (req, res) => {
  db.query("DELETE FROM Movie WHERE movieID=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/movies", (req, res) => {
  db.query("DELETE FROM Movie", (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
// ═══════════════════════════════
//  REVIEWERS CRUD
// ═══════════════════════════════
app.get("/reviewers", (req, res) => {
  db.query("SELECT reviewerID, rName, rEmail, rDate FROM Reviewer", (err, result) => {
    if (err) return res.status(500).json({ error: "DB алдаа" });
    res.json(result.map(r => ({ id: r.reviewerID, name: r.rName, email: r.rEmail, date: r.rDate })));
  });
});
 
app.post("/reviewers", (req, res) => {
  const { id, name, email, pass, date } = req.body;
  db.query("INSERT INTO Reviewer VALUES (?, ?, ?, ?, ?)", [id, name, email || null, pass || null, date || null], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.put("/reviewers/:id", (req, res) => {
  const { name, email, date } = req.body;
  db.query("UPDATE Reviewer SET rName=?, rEmail=?, rDate=? WHERE reviewerID=?",
    [name, email || null, date || null, req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/reviewers/:id", (req, res) => {
  db.query("DELETE FROM Reviewer WHERE reviewerID=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/reviewers", (req, res) => {
  db.query("DELETE FROM Reviewer", (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
// ═══════════════════════════════
//  RATINGS CRUD
// ═══════════════════════════════
app.get("/ratings", (req, res) => {
  const sql = `SELECT r.movieID, m.title, r.reviewerID, rv.rName, r.stars, r.ratingDate
    FROM Rating r
    LEFT JOIN Movie m ON r.movieID = m.movieID
    LEFT JOIN Reviewer rv ON r.reviewerID = rv.reviewerID`;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "DB алдаа" });
    res.json(result.map(r => ({ movieID: r.movieID, movieName: r.title, reviewerID: r.reviewerID, reviewerName: r.rName, stars: r.stars, date: r.ratingDate })));
  });
});
 
app.post("/ratings", (req, res) => {
  const { movieID, reviewerID, stars, date } = req.body;
  db.query("INSERT INTO Rating VALUES (?, ?, ?, ?)", [movieID, reviewerID, stars || null, date || null], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.put("/ratings/:movieID/:reviewerID", (req, res) => {
  const { stars, date } = req.body;
  db.query("UPDATE Rating SET stars=?, ratingDate=? WHERE movieID=? AND reviewerID=?",
    [stars || null, date || null, req.params.movieID, req.params.reviewerID], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/ratings/:movieID/:reviewerID", (req, res) => {
  db.query("DELETE FROM Rating WHERE movieID=? AND reviewerID=?",
    [req.params.movieID, req.params.reviewerID], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/ratings", (req, res) => {
  db.query("DELETE FROM Rating", (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
// ═══════════════════════════════
//  VIEWERS CRUD
// ═══════════════════════════════
app.get("/viewers", (req, res) => {
  const sql = `SELECT v.movieID, m.title, v.reviewerID, rv.rName, v.vDate
    FROM Viewer v
    LEFT JOIN Movie m ON v.movieID = m.movieID
    LEFT JOIN Reviewer rv ON v.reviewerID = rv.reviewerID`;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "DB алдаа" });
    res.json(result.map(v => ({ movieID: v.movieID, movieName: v.title, reviewerID: v.reviewerID, reviewerName: v.rName, date: v.vDate })));
  });
});
 
app.post("/viewers", (req, res) => {
  const { movieID, reviewerID, date } = req.body;
  db.query("INSERT INTO Viewer VALUES (?, ?, ?)", [movieID, reviewerID, date || null], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/viewers/:movieID/:reviewerID", (req, res) => {
  db.query("DELETE FROM Viewer WHERE movieID=? AND reviewerID=?",
    [req.params.movieID, req.params.reviewerID], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/viewers", (req, res) => {
  db.query("DELETE FROM Viewer", (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
// ═══════════════════════════════
//  COMMENTS CRUD
// ═══════════════════════════════
app.get("/comments", (req, res) => {
  const sql = `SELECT c.movieID, m.title, c.reviewerID, rv.rName, c.vDate, c.comm
    FROM Comments c
    LEFT JOIN Movie m ON c.movieID = m.movieID
    LEFT JOIN Reviewer rv ON c.reviewerID = rv.reviewerID`;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "DB алдаа" });
    res.json(result.map(c => ({ movieID: c.movieID, movieName: c.title, reviewerID: c.reviewerID, reviewerName: c.rName, date: c.vDate, comment: c.comm })));
  });
});
 
app.post("/comments", (req, res) => {
  const { movieID, reviewerID, date, comment } = req.body;
  db.query("INSERT INTO Comments VALUES (?, ?, ?, ?)", [movieID, reviewerID, date || null, comment || null], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.put("/comments/:movieID/:reviewerID", (req, res) => {
  const { comment, date } = req.body;
  db.query("UPDATE Comments SET comm=?, vDate=? WHERE movieID=? AND reviewerID=?",
    [comment || null, date || null, req.params.movieID, req.params.reviewerID], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/comments/:movieID/:reviewerID", (req, res) => {
  db.query("DELETE FROM Comments WHERE movieID=? AND reviewerID=?",
    [req.params.movieID, req.params.reviewerID], (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.delete("/comments", (req, res) => {
  db.query("DELETE FROM Comments", (err) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: true });
  });
});
 
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});