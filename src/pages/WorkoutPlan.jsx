import React, { useState } from "react";
import { useFitness } from "../context/FitnessContext";
import { generateWorkoutPlan } from "../services/geminiService";
import { supabase } from "../services/supabaseClient";

export function WorkoutPlan() {
  const { state, dispatch } = useFitness();
  const { user, profile, workoutPlan } = state;
  const [preference, setPreference] = useState("Gym");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const handleGenerate = async () => {
    if (!profile) {
      setStatusMsg("Please complete your profile details first!");
      return;
    }

    setLoading(true);
    setStatusMsg(
      `Asking Gemini AI to generate a ${preference} workout plan...`,
    );

    try {
      // 1. Call Gemini API
      const newPlan = await generateWorkoutPlan(profile, preference);

      // 2. Save plan to Supabase workout_plans table
      if (user) {
        const { error } = await supabase.from("workout_plans").insert({
          user_id: user.id,
          plan_data: newPlan,
        });

        if (error) {
          console.error("Supabase workout_plans insert error:", error);
        }
      }

      // 3. Update global context state
      dispatch({ type: "SET_WORKOUT_PLAN", payload: newPlan });
      setStatusMsg("New Workout Plan generated and saved successfully!");
    } catch (err) {
      console.error("Workout generation error:", err);
      setStatusMsg(
        `Error generating workout plan: ${err.message || "Unknown error"}`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: "860px" }}>
      <h2 className="page-title">🏋️ AI Workout Routine</h2>
      <p className="page-subtitle">
        Custom routine built for your fitness level (
        <strong>{profile?.fitness_level || "Beginner"}</strong>) and goal (
        <strong>{profile?.goal || "General Fitness"}</strong>).
      </p>

      <div
        style={{
          display: "flex",
          gap: "15px",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <label>
          <strong>Workout Location Preference:</strong>
        </label>
        <select
          value={preference}
          onChange={(e) => setPreference(e.target.value)}
          style={{ padding: "8px" }}
        >
          <option value="Gym">Gym (Free weights & machines)</option>
          <option value="Home">Home (Bodyweight & resistance bands)</option>
        </select>

        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            padding: "10px 20px",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          {loading
            ? "Generating with Gemini AI..."
            : "✨ Generate AI Workout Plan"}
        </button>
      </div>

      {statusMsg && <div className="page-message">{statusMsg}</div>}

      {workoutPlan ? (
        <div className="page-panel">
          <h3>{workoutPlan.title || "Your Workout Routine"}</h3>

          {workoutPlan.weeklySchedule &&
            workoutPlan.weeklySchedule.map((dayPlan, idx) => (
              <div
                key={idx}
                className="page-card"
                style={{ marginBottom: "15px" }}
              >
                <h4 style={{ margin: "0 0 10px 0", color: "#222" }}>
                  📅 {dayPlan.day} - {dayPlan.focus}
                </h4>

                <table
                  border="1"
                  cellPadding="8"
                  style={{ width: "100%", borderCollapse: "collapse" }}
                >
                  <thead>
                    <tr style={{ background: "#eee" }}>
                      <th>Exercise Name</th>
                      <th>Sets</th>
                      <th>Reps / Duration</th>
                      <th>Trainer Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dayPlan.exercises &&
                      dayPlan.exercises.map((ex, exIdx) => (
                        <tr key={exIdx}>
                          <td>
                            <strong>{ex.name}</strong>
                          </td>
                          <td>{ex.sets}</td>
                          <td>{ex.reps}</td>
                          <td>{ex.notes || "-"}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ))}
        </div>
      ) : (
        <p>
          No workout plan generated yet. Click the button above to generate your
          routine!
        </p>
      )}
    </div>
  );
}
