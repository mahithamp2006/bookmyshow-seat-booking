const express = require("express");
const db = require("../db");
const { v4: uuid } = require("uuid");

const router = express.Router();

/* ------------------ SEED SEATS ------------------ */
router.post("/seed", (req, res) => {
  db.serialize(() => {
    db.run("DELETE FROM seats");

    for (let i = 1; i <= 30; i++) {
      const seatId = `A${i}`;
      db.run(
        `INSERT INTO seats (seatId, status, heldBy, bookedBy, holdExpiry)
         VALUES (?, 'AVAILABLE', NULL, NULL, NULL)`,
        [seatId]
      );
    }

    res.json({ message: "30 seats created successfully" });
  });
});

/* ------------------ GET ALL SEATS ------------------ */
router.get("/seats", (req, res) => {
  const now = Date.now();

  db.run(
    `UPDATE seats
     SET status='AVAILABLE', heldBy=NULL, holdExpiry=NULL
     WHERE status='HELD' AND holdExpiry < ?`,
    [now],
    () => {
      db.all("SELECT * FROM seats", [], (err, rows) => {
        res.json(rows);
      });
    }
  );
});

/* ------------------ HOLD SEAT (SINGLE) ------------------ */
router.post("/hold", (req, res) => {
  const { seatId, name } = req.body;
  const bookingId = uuid();
  const expiry = Date.now() + 2 * 60 * 1000;

  db.get(
    "SELECT * FROM seats WHERE seatId = ?",
    [seatId],
    (err, seat) => {
      if (!seat) {
        return res.status(404).json({ error: "Seat not found" });
      }

      if (seat.status !== "AVAILABLE") {
        return res.status(400).json({ error: "Seat not available" });
      }

      db.run(
        `UPDATE seats
         SET status='HELD', heldBy=?, holdExpiry=?
         WHERE seatId=?`,
        [name, expiry, seatId],
        () => {
          res.json({
            bookingId,
            seatId,
            status: "HELD",
            heldBy: name,
            holdExpiry: expiry
          });
        }
      );
    }
  );
});

/* ------------------ HOLD MULTIPLE SEATS ------------------ */
router.post("/hold-multiple", (req, res) => {
  const { seatIds, name } = req.body;
  const expiry = Date.now() + 2 * 60 * 1000;

  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    return res.status(400).json({ error: "seatIds array required" });
  }

  db.serialize(() => {
    for (const seatId of seatIds) {
      db.run(
        `UPDATE seats
         SET status='HELD', heldBy=?, holdExpiry=?
         WHERE seatId=? AND status='AVAILABLE'`,
        [name, expiry, seatId]
      );
    }

    res.json({
      status: "HELD",
      seats: seatIds,
      heldBy: name
    });
  });
});

/* ------------------ CONFIRM BOOKING (SINGLE) ------------------ */
router.post("/confirm", (req, res) => {
  const { seatId, name } = req.body;

  db.get(
    "SELECT * FROM seats WHERE seatId = ?",
    [seatId],
    (err, seat) => {
      if (!seat) {
        return res.status(404).json({ error: "Seat not found" });
      }

      if (seat.status === "BOOKED") {
        return res.status(400).json({ error: "Seat already booked" });
      }

      if (seat.status !== "HELD") {
        return res.status(400).json({ error: "Seat is not held" });
      }

      db.run(
        `UPDATE seats
         SET status='BOOKED',
             bookedBy=?,
             heldBy=NULL,
             holdExpiry=NULL
         WHERE seatId=?`,
        [name, seatId],
        () => {
          res.json({
            seatId,
            status: "BOOKED",
            bookedBy: name,
            payment: "CONFIRMED"
          });
        }
      );
    }
  );
});

/* ------------------ CANCEL MULTIPLE SEATS (NEW) ------------------ */
router.post("/cancel-multiple", (req, res) => {
  const { seatIds } = req.body;

  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    return res.status(400).json({ error: "seatIds array required" });
  }

  db.serialize(() => {
    for (const seatId of seatIds) {
      db.run(
        `UPDATE seats
         SET status='AVAILABLE',
             heldBy=NULL,
             holdExpiry=NULL
         WHERE seatId=? AND status='HELD'`,
        [seatId]
      );
    }

    res.json({
      status: "CANCELLED",
      seats: seatIds
    });
  });
});

/* ------------------ CANCEL HOLD (SINGLE) ------------------ */
router.post("/cancel", (req, res) => {
  const { seatId } = req.body;

  db.get(
    "SELECT * FROM seats WHERE seatId = ?",
    [seatId],
    (err, seat) => {
      if (!seat) {
        return res.status(404).json({ error: "Seat not found" });
      }

      if (seat.status !== "HELD") {
        return res.status(400).json({ error: "Seat is not held" });
      }

      db.run(
        `UPDATE seats
         SET status='AVAILABLE',
             heldBy=NULL,
             holdExpiry=NULL
         WHERE seatId=?`,
        [seatId],
        () => {
          res.json({
            seatId,
            status: "AVAILABLE",
            message: "Hold cancelled"
          });
        }
      );
    }
  );
});

/* ------------------ EXPORT ROUTER ------------------ */
module.exports = router;
