const BASE = "http://localhost:3001/api";

/* ---------- SEED & GET ---------- */
export const seedSeats = () =>
  fetch(`${BASE}/seed`, { method: "POST" });

export const getSeats = () =>
  fetch(`${BASE}/seats`).then(r => r.json());

/* ---------- SINGLE SEAT APIs ---------- */
export const holdSeat = (seatId, name) =>
  fetch(`${BASE}/hold`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seatId, name })
  }).then(r => r.json());

export const confirmSeat = (seatId, name) =>
  fetch(`${BASE}/confirm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seatId, name })
  }).then(r => r.json());

export const cancelSeat = (seatId) =>
  fetch(`${BASE}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seatId })
  }).then(r => r.json());

/* ---------- MULTIPLE SEAT APIs (NEW) ---------- */
export const holdMultiple = (seatIds, name) =>
  fetch(`${BASE}/hold-multiple`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seatIds, name })
  }).then(res => res.json());

export const confirmMultiple = (seatIds, name) =>
  fetch(`${BASE}/confirm-multiple`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seatIds, name })
  }).then(res => res.json());

export const cancelMultiple = (seatIds) =>
  fetch(`${BASE}/cancel-multiple`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seatIds })
  }).then(res => res.json());
