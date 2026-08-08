import React, { useState, useEffect } from "react";
import { useFitness } from "../context/FitnessContext";
import { supabase } from "../services/supabaseClient";

export function HabitTracker() {
  const { state, dispatch } = useFitness();
  const { user, habits } = state;

  const todayStr = new Date().toISOString().split("T")[0];

  const [todayHabits, setTodayHabits] = useState({
    meals: false,
    water: false,
    workout: false,
    sleep: false,
  });

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (habits) {
      setTodayHabits({
        meals: habits.meals || false,
        water: habits.water || false,
        workout: habits.workout || false,
        sleep: habits.sleep || false,
      });
    }
  }, [habits]);

  const handleToggle = async (key) => {
    if (!user) return;
    const updated = { ...todayHabits, [key]: !todayHabits[key] };
    setTodayHabits(updated);
    setSaving(true);
    setMsg("");

    try {
      const payload = {
        user_id: user.id,
        date: todayStr,
        ...updated,
      };

      const { data, error } = await supabase
        .from("habits")
        .upsert(payload, { onConflict: "user_id, date" })
        .select();

      if (error) throw error;

      dispatch({ type: "SET_HABITS", payload: data ? data[0] : payload });
      setMsg("Habit saved!");
    } catch (err) {
      console.error("Save habit error:", err);
      setMsg(`Error updating habit: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const completedCount = Object.values(todayHabits).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / 4) * 100);

  return (
    <div className="page-shell" style={{ maxWidth: "660px" }}>
      <h2 className="page-title">📅 Daily Habit Tracker ({todayStr})</h2>
      <p className="page-subtitle">
        Check off your essential wellness habits for today to build consistency.
      </p>

      {msg && <div className="page-message">{msg}</div>}

      <div className="page-panel" style={{ marginBottom: "20px" }}>
        <strong>
          Today's Completion: {completedCount} / 4 ({progressPercent}%)
        </strong>
        <div
          style={{
            width: "100%",
            height: "16px",
            background: "#eee",
            marginTop: "8px",
            border: "1px solid #ccc",
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: "100%",
              background: "green",
            }}
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <label
          className="page-card"
          style={{
            cursor: "pointer",
            background: todayHabits.meals
              ? "rgba(34, 197, 94, 0.12)"
              : "transparent",
          }}
        >
          <input
            type="checkbox"
            checked={todayHabits.meals}
            onChange={() => handleToggle("meals")}
            disabled={saving}
          />{" "}
          <strong>🥗 Clean Nutrition & Meals</strong> (Followed diet plan)
        </label>

        <label
          className="page-card"
          style={{
            cursor: "pointer",
            background: todayHabits.water
              ? "rgba(34, 197, 94, 0.12)"
              : "transparent",
          }}
        >
          <input
            type="checkbox"
            checked={todayHabits.water}
            onChange={() => handleToggle("water")}
            disabled={saving}
          />{" "}
          <strong>💧 Hydration Target</strong> (Drank 3+ Liters of water)
        </label>

        <label
          className="page-card"
          style={{
            cursor: "pointer",
            background: todayHabits.workout
              ? "rgba(34, 197, 94, 0.12)"
              : "transparent",
          }}
        >
          <input
            type="checkbox"
            checked={todayHabits.workout}
            onChange={() => handleToggle("workout")}
            disabled={saving}
          />{" "}
          <strong>🏋️ Daily Workout Completed</strong> (Gym or Home session)
        </label>

        <label
          className="page-card"
          style={{
            cursor: "pointer",
            background: todayHabits.sleep
              ? "rgba(34, 197, 94, 0.12)"
              : "transparent",
          }}
        >
          <input
            type="checkbox"
            checked={todayHabits.sleep}
            onChange={() => handleToggle("sleep")}
            disabled={saving}
          />{" "}
          <strong>😴 Quality Rest</strong> (Slept 7+ hours)
        </label>
      </div>
    </div>
  );
}
