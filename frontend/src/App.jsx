import { useEffect, useState } from "react";
import {
  seedSeats,
  getSeats,
  holdSeat,
  confirmSeat,
  cancelSeat
} from "./api";
import "./App.css";

export default function App() {
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [name, setName] = useState("");
  const [status, setStatus] = useState(null);

  const loadSeats = async () => {
    const data = await getSeats();
    setSeats(data);
  };

  /* 🔹 1. Initial load */
  useEffect(() => {
    loadSeats();
  }, []);

  /* 🔹 2. POLLING – sync every 2 seconds */
  useEffect(() => {
    const interval = setInterval(() => {
      loadSeats(); // 🔥 always sync from backend
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const toggleSeat = (seatId) => {
    setSelectedSeats(prev =>
      prev.includes(seatId)
        ? prev.filter(s => s !== seatId)
        : [...prev, seatId]
    );
  };

  const holdSelectedSeats = async () => {
    for (const seatId of selectedSeats) {
      await holdSeat(seatId, name);
    }
    setStatus({
      status: "HELD",
      seats: selectedSeats,
      heldBy: name
    });
    loadSeats();
  };

  const confirmSelectedSeats = async () => {
    for (const seatId of selectedSeats) {
      await confirmSeat(seatId, name);
    }
    setStatus({
      status: "BOOKED",
      seats: selectedSeats,
      bookedBy: name,
      payment: "CONFIRMED"
    });
    setSelectedSeats([]);
    loadSeats();
  };

  const cancelSelectedSeats = async () => {
    for (const seatId of selectedSeats) {
      await cancelSeat(seatId);
    }
    setStatus({
      status: "CANCELLED",
      seats: selectedSeats
    });
    setSelectedSeats([]);
    loadSeats();
  };

  return (
    <div className="container">
      <h1>Book My Show</h1>

      <button onClick={() => seedSeats().then(loadSeats)}>
        Seed Show + 30 Seats
      </button>

      <div className="row">
        <label>Name:</label>
        <input value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div className="actions">
        <button
          disabled={!selectedSeats.length}
          onClick={holdSelectedSeats}
        >
          Checkout (Hold Seats)
        </button>

        <button
          disabled={!selectedSeats.length}
          onClick={confirmSelectedSeats}
        >
          Confirm (mock payment)
        </button>

        <button
          disabled={!selectedSeats.length}
          onClick={cancelSelectedSeats}
        >
          Cancel Hold
        </button>
      </div>

      {status && (
        <div className="status">
          <p>Status: <b>{status.status}</b></p>
          <p>Seats: {status.seats.join(", ")}</p>
          {status.heldBy && <p>Held by: {status.heldBy}</p>}
          {status.payment && <p>Payment: {status.payment}</p>}
        </div>
      )}

      <h3>All Seats</h3>
      <div className="grid">
        {seats.map(seat => (
          <div
            key={seat.seatId}
            className={`seat ${seat.status} ${
              selectedSeats.includes(seat.seatId) ? "SELECTED" : ""
            }`}
            onClick={() =>
              seat.status === "AVAILABLE" && toggleSeat(seat.seatId)
            }
          >
            {seat.seatId}
            <br />
            {seat.status}
          </div>
        ))}
      </div>
    </div>
  );
}
