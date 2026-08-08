import React from "react";
import { useFitness } from "../context/FitnessContext";

export function Dashboard({ setPage }) {
  const { state } = useFitness();
  const { profile, dietPlan, workoutPlan, habits, progress } = state;

  const todayHabitsCount = habits
    ? [habits.meals, habits.water, habits.workout, habits.sleep].filter(Boolean)
        .length
    : 0;

  const currentWeight =
    profile?.weight || (progress.length > 0 ? progress[0].weight : "Not set");

  return (
    <div className="page-shell">
      <h2 className="page-title">📊 Fitness Dashboard</h2>
      <p className="page-subtitle">
        Welcome back, <strong>{profile?.name || "Athlete"}</strong>! Here is
        your daily fitness summary.
      </p>

      {/* Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "15px",
          marginBottom: "25px",
        }}
      >
        <div className="page-card">
          <small>Current Weight</small>
          <h3 style={{ margin: "5px 0" }}>{currentWeight} kg</h3>
        </div>

        <div className="page-card">
          <small>Primary Goal</small>
          <h3 style={{ margin: "5px 0", color: "darkblue" }}>
            {profile?.goal || "Not set"}
          </h3>
        </div>

        <div className="page-card">
          <small>Today's Habits</small>
          <h3 style={{ margin: "5px 0", color: "darkgreen" }}>
            {todayHabitsCount} / 4 Done
          </h3>
        </div>

        <div className="page-card">
          <small>Fitness Level</small>
          <h3 style={{ margin: "5px 0" }}>
            {profile?.fitness_level || "Beginner"}
          </h3>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "30px",
          flexWrap: "wrap",
        }}
      >
        <button
          onClick={() => setPage("goals")}
          style={{ padding: "10px 15px" }}
        >
          🎯 Update Goal
        </button>
        <button
          onClick={() => setPage("diet")}
          style={{ padding: "10px 15px" }}
        >
          🥗 View AI Diet Plan
        </button>
        <button
          onClick={() => setPage("workout")}
          style={{ padding: "10px 15px" }}
        >
          🏋️ View AI Workout Plan
        </button>
        <button
          onClick={() => setPage("habits")}
          style={{ padding: "10px 15px" }}
        >
          📅 Log Habits
        </button>
        <button
          onClick={() => setPage("progress")}
          style={{ padding: "10px 15px" }}
        >
          📈 Record Weigh-In
        </button>
        <button
          onClick={() => setPage("chat")}
          style={{ padding: "10px 15px" }}
        >
          🤖 Ask AI Coach
        </button>
      </div>

      {/* Summaries Grid */}
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}
      >
        {/* Diet Summary */}
        <div style={{ border: "1px solid #ccc", padding: "15px" }}>
          <h3 style={{ marginTop: 0 }}>🥗 Current Diet Plan</h3>
          {dietPlan ? (
            <div>
              <p>
                <strong>{dietPlan.title}</strong>
              </p>
              <p>
                Daily Calories: <strong>{dietPlan.totalCalories} kcal</strong>
              </p>
              <p>
                Protein: <strong>{dietPlan.macros?.protein}</strong> | Carbs:{" "}
                <strong>{dietPlan.macros?.carbs}</strong>
              </p>
              <button onClick={() => setPage("diet")}>Open Full Plan →</button>
            </div>
          ) : (
            <div>
              <p>No diet plan generated yet.</p>
              <button onClick={() => setPage("diet")}>
                Generate AI Diet Plan →
              </button>
            </div>
          )}
        </div>

        {/* Workout Summary */}
        <div className="page-panel">
          <h3 style={{ marginTop: 0 }}>🏋️ Current Workout Routine</h3>
          {workoutPlan ? (
            <div>
              <p>
                <strong>{workoutPlan.title}</strong>
              </p>
              <p>
                Days Planned:{" "}
                <strong>
                  {workoutPlan.weeklySchedule?.length || 0} Days/Week
                </strong>
              </p>
              <button onClick={() => setPage("workout")}>
                Open Full Routine →
              </button>
            </div>
          ) : (
            <div>
              <p>No workout plan generated yet.</p>
              <button onClick={() => setPage("workout")}>
                Generate AI Workout →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
