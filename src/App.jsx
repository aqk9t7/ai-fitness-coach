import React, { useEffect, useState } from "react";
import { FitnessProvider, useFitness } from "./context/FitnessContext";
import { Navbar } from "./components/Navbar";
import { Auth } from "./pages/Auth";
import { Profile } from "./pages/Profile";
import { GoalSelection } from "./pages/GoalSelection";
import { BodyImageUpload } from "./pages/BodyImageUpload";
import { DietPlan } from "./pages/DietPlan";
import { WorkoutPlan } from "./pages/WorkoutPlan";
import { HabitTracker } from "./pages/HabitTracker";
import { ProgressTracker } from "./pages/ProgressTracker";
import { AIChatbot } from "./pages/AIChatbot";
import { Dashboard } from "./pages/Dashboard";
import { AdminPanel } from "./pages/AdminPanel";

function MainContent({ theme, toggleTheme }) {
  const { state } = useFitness();
  const { user, loading } = state;
  const [page, setPage] = useState("dashboard");

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "18px",
          background:
            theme === "dark"
              ? "linear-gradient(135deg, #020617, #111827)"
              : "linear-gradient(135deg, #f8fafc, #eef2ff)",
          color: theme === "dark" ? "#f8fafc" : "#0f172a",
          transition: "all 220ms ease",
        }}
      >
        ⏳ Loading AI Fitness Coach application...
      </div>
    );
  }

  // If user is not authenticated, display login/signup screen
  if (!user) {
    return <Auth setPage={setPage} theme={theme} toggleTheme={toggleTheme} />;
  }

  // Render requested page using simple state-based routing
  const renderPage = () => {
    switch (page) {
      case "profile":
        return <Profile />;
      case "goals":
        return <GoalSelection setPage={setPage} />;
      case "bodyImages":
        return <BodyImageUpload />;
      case "diet":
        return <DietPlan />;
      case "workout":
        return <WorkoutPlan />;
      case "habits":
        return <HabitTracker />;
      case "progress":
        return <ProgressTracker />;
      case "chat":
        return <AIChatbot />;
      case "admin":
        return <AdminPanel />;
      case "dashboard":
      default:
        return <Dashboard setPage={setPage} />;
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          theme === "dark"
            ? "linear-gradient(135deg, #020617, #111827)"
            : "linear-gradient(135deg, #f8fafc, #eef2ff)",
        color: theme === "dark" ? "#f8fafc" : "#0f172a",
        transition: "all 220ms ease",
      }}
    >
      <Navbar
        currentPage={page}
        setPage={setPage}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <main style={{ padding: "0 20px 40px 20px" }}>{renderPage()}</main>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("fitness-theme") || "light";
    }
    return "light";
  });

  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem("fitness-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <FitnessProvider>
      <MainContent theme={theme} toggleTheme={toggleTheme} />
    </FitnessProvider>
  );
}
