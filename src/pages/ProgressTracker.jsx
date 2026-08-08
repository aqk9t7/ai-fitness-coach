import React, { useState } from "react";
import { useFitness } from "../context/FitnessContext";
import { supabase } from "../services/supabaseClient";

export function ProgressTracker() {
  const { state, dispatch } = useFitness();
  const { user, progress } = state;

  const [weight, setWeight] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const handleAddLog = async (e) => {
    e.preventDefault();
    if (!user || !weight) return;

    setSaving(true);
    setMsg("");

    try {
      const newEntry = {
        user_id: user.id,
        weight: parseFloat(weight),
        notes: notes,
      };

      const { data, error } = await supabase
        .from("progress")
        .insert(newEntry)
        .select();

      if (error) throw error;

      const updatedLogs = [data[0], ...progress];
      dispatch({ type: "SET_PROGRESS", payload: updatedLogs });

      // Also update latest weight in profile
      await supabase
        .from("profiles")
        .update({ weight: parseFloat(weight) })
        .eq("id", user.id);

      setMsg("Progress entry recorded successfully!");
      setWeight("");
      setNotes("");
    } catch (err) {
      console.error("Progress insert error:", err);
      setMsg(`Error saving progress: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const initialWeight =
    progress.length > 0 ? progress[progress.length - 1].weight : null;
  const currentWeight = progress.length > 0 ? progress[0].weight : null;
  const weightDiff =
    currentWeight && initialWeight
      ? (currentWeight - initialWeight).toFixed(1)
      : null;

  return (
    <div className="page-shell" style={{ maxWidth: "760px" }}>
      <h2 className="page-title">📈 Body Progress Log</h2>
      <p className="page-subtitle">
        Record your weigh-ins and notes over time to measure your real
        transformation.
      </p>

      {msg && <div className="page-message">{msg}</div>}

      {weightDiff !== null && (
        <div className="page-panel" style={{ marginBottom: "20px" }}>
          <strong>Total Transformation Progress:</strong>{" "}
          {weightDiff > 0 ? `+${weightDiff}` : weightDiff} kg since starting!
        </div>
      )}

      <form
        onSubmit={handleAddLog}
        className="page-panel"
        style={{ marginBottom: "25px" }}
      >
        <h3>Log New Weigh-In</h3>
        <div style={{ display: "flex", gap: "15px", marginBottom: "12px" }}>
          <div style={{ width: "200px" }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Weight (kg):
            </label>
            <input
              type="number"
              step="0.1"
              required
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="e.g. 71.2"
              style={{ width: "100%", padding: "8px" }}
            />
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ display: "block", marginBottom: "4px" }}>
              Notes / Milestone:
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Energy levels high, waist measurement down 1 cm"
              style={{ width: "100%", padding: "8px" }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          style={{ padding: "8px 16px", fontWeight: "bold" }}
        >
          {saving ? "Recording..." : "Record Log"}
        </button>
      </form>

      <hr />

      <h3>Weigh-In History</h3>
      {progress.length === 0 ? (
        <p>No progress records logged yet.</p>
      ) : (
        <table
          border="1"
          cellPadding="8"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <thead>
            <tr style={{ background: "#eee" }}>
              <th>Date</th>
              <th>Recorded Weight</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {progress.map((item) => (
              <tr key={item.id}>
                <td>{new Date(item.created_at).toLocaleDateString()}</td>
                <td>
                  <strong>{item.weight} kg</strong>
                </td>
                <td>{item.notes || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
