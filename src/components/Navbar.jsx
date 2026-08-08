import React from "react";
import { useFitness } from "../context/FitnessContext";

export function Navbar({ currentPage, setPage, theme, toggleTheme }) {
  const { state, logout } = useFitness();
  const { user, profile } = state;

  if (!user) return null;

  const isDark = theme === "dark";
  const isAdmin = profile?.role === "admin";

  const navStyle = {
    padding: "14px 18px",
    marginBottom: "20px",
    borderRadius: "20px",
    border: `1px solid ${isDark ? "#334155" : "#e2e8f0"}`,
    background: isDark ? "rgba(15, 23, 42, 0.88)" : "rgba(255, 255, 255, 0.85)",
    color: isDark ? "#f8fafc" : "#0f172a",
    boxShadow: isDark
      ? "0 20px 45px rgba(2, 6, 23, 0.45)"
      : "0 18px 38px rgba(15, 23, 42, 0.08)",
    backdropFilter: "blur(16px)",
  };

  const pillClass = (pageName) =>
    `nav-pill${currentPage === pageName ? " active" : ""}`;

  return (
    <nav style={navStyle}>
      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontWeight: 800,
            letterSpacing: "0.02em",
          }}
        >
          <span style={{ fontSize: "1.1rem" }}>💪</span>
          <span>AI Fitness Coach</span>
        </div>

        <button
          type="button"
          className={pillClass("dashboard")}
          onClick={() => setPage("dashboard")}
        >
          Dashboard
        </button>
        <button
          type="button"
          className={pillClass("profile")}
          onClick={() => setPage("profile")}
        >
          Profile
        </button>
        <button
          type="button"
          className={pillClass("goals")}
          onClick={() => setPage("goals")}
        >
          Goals
        </button>
        <button
          type="button"
          className={pillClass("bodyImages")}
          onClick={() => setPage("bodyImages")}
        >
          Body Images
        </button>
        <button
          type="button"
          className={pillClass("diet")}
          onClick={() => setPage("diet")}
        >
          Diet Plan
        </button>
        <button
          type="button"
          className={pillClass("workout")}
          onClick={() => setPage("workout")}
        >
          Workout Plan
        </button>
        <button
          type="button"
          className={pillClass("habits")}
          onClick={() => setPage("habits")}
        >
          Habits
        </button>
        <button
          type="button"
          className={pillClass("progress")}
          onClick={() => setPage("progress")}
        >
          Progress
        </button>
        <button
          type="button"
          className={pillClass("chat")}
          onClick={() => setPage("chat")}
        >
          AI Chat
        </button>

        <button
          type="button"
          className={`nav-pill admin-pill${currentPage === "admin" ? " active" : ""}`}
          onClick={() => setPage("admin")}
        >
          ⚙️ Admin Panel
        </button>

        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            className="theme-switch"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            <span
              className={`theme-switch-track ${theme === "dark" ? "dark" : "light"}`}
            >
              <span
                className={`theme-switch-thumb ${theme === "dark" ? "active" : ""}`}
              />
            </span>
            <span className="theme-switch-icon">
              {theme === "dark" ? "🌙" : "☀️"}
            </span>
          </button>

          <span className={`role-chip ${isAdmin ? "admin" : ""}`}>
            {isAdmin ? "Admin" : "Member"}
          </span>

          <span style={{ fontSize: "0.95rem" }}>
            {profile?.name || user.email}
          </span>
          <button type="button" className="action-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
