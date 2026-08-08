import React, { useState } from "react";
import { useFitness } from "../context/FitnessContext";
import { supabase } from "../services/supabaseClient";

export function GoalSelection({ setPage }) {
  const { state, dispatch } = useFitness();
  const { user, profile } = state;
  const [selectedGoal, setSelectedGoal] = useState(
    profile?.goal || "Weight Loss",
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const goals = [
    {
      id: "Weight Loss",
      title: "🔥 Weight Loss",
      desc: "Burn fat and achieve a leaner body with calorie-deficit meals and high-cardio/HIIT exercises.",
    },
    {
      id: "Weight Gain",
      title: "📈 Weight Gain",
      desc: "Increase body weight healthily using surplus caloric meals and progressive overload.",
    },
    {
      id: "Muscle Gain",
      title: "💪 Muscle Gain",
      desc: "Build lean muscle mass with high-protein diet plans and strength/hypertrophy training.",
    },
    {
      id: "Maintenance",
      title: "⚖️ Maintenance",
      desc: "Maintain current body weight, improve stamina, and keep a balanced daily nutrition routine.",
    },
  ];

  const handleSaveGoal = async () => {
    if (!user) return;
    setSaving(true);
    setMsg("");

    try {
      const updatedProfile = {
        ...profile,
        id: user.id,
        goal: selectedGoal,
      };

      const { error } = await supabase.from("profiles").upsert(updatedProfile);
      if (error) throw error;

      dispatch({ type: "SET_PROFILE", payload: updatedProfile });
      setMsg(`Goal successfully updated to: ${selectedGoal}!`);
    } catch (err) {
      console.error("Goal update error:", err);
      setMsg(`Failed to save goal: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-shell" style={{ maxWidth: "760px" }}>
      <h2 className="page-title">🎯 Select Your Primary Fitness Goal</h2>
      <p className="page-subtitle">
        Your AI diet and workout plans will be automatically customized based on
        your goal selection.
      </p>

      {msg && <div className="page-message">{msg}</div>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "15px",
          marginBottom: "20px",
        }}
      >
        {goals.map((g) => {
          const isSelected = selectedGoal === g.id;
          return (
            <div
              key={g.id}
              onClick={() => setSelectedGoal(g.id)}
              className={`selection-card ${isSelected ? "active" : ""}`}
              style={{
                backgroundColor: isSelected
                  ? "rgba(37, 99, 235, 0.1)"
                  : "transparent",
              }}
            >
              <h3 style={{ marginTop: 0 }}>{g.title}</h3>
              <p style={{ fontSize: "14px", color: "#555" }}>{g.desc}</p>
              {isSelected && (
                <span style={{ color: "blue", fontWeight: "bold" }}>
                  ✓ Selected
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: "10px" }}>
        <button
          onClick={handleSaveGoal}
          disabled={saving}
          style={{ padding: "10px 20px", fontWeight: "bold" }}
        >
          {saving ? "Saving..." : "Confirm & Save Goal"}
        </button>
        <button
          onClick={() => setPage("diet")}
          style={{ padding: "10px 20px" }}
        >
          Go to AI Diet Plan →
        </button>
      </div>
    </div>
  );
}
