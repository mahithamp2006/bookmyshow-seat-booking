const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./bms.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS seats (
      seatId TEXT PRIMARY KEY,
      status TEXT,
      heldBy TEXT,
      holdExpiry INTEGER,
      bookedBy TEXT
    )
  `);
});

module.exports = db;
