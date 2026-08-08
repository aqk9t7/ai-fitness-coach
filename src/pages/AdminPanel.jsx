import React, { useState, useEffect } from "react";
import { useFitness } from "../context/FitnessContext";
import { supabase } from "../services/supabaseClient";

export function AdminPanel() {
  const { state } = useFitness();
  const { user, profile } = state;

  const [activeTab, setActiveTab] = useState("analytics");
  const [usersList, setUsersList] = useState([]);
  const [dietPlansList, setDietPlansList] = useState([]);
  const [workoutPlansList, setWorkoutPlansList] = useState([]);
  const [chatLogs, setChatLogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    totalDietPlans: 0,
    totalWorkoutPlans: 0,
    totalHabitsLogged: 0,
  });

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    if (profile?.role === "admin") {
      fetchAdminData();
    }
  }, [profile]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Users
      const { data: usersData } = await supabase.from("profiles").select("*");
      setUsersList(usersData || []);

      // 2. Fetch Diet Plans
      const { data: dietData } = await supabase.from("diet_plans").select("*");
      setDietPlansList(dietData || []);

      // 3. Fetch Workout Plans
      const { data: workoutData } = await supabase
        .from("workout_plans")
        .select("*");
      setWorkoutPlansList(workoutData || []);

      // 4. Fetch Chat Logs
      const { data: chatData } = await supabase
        .from("chat_messages")
        .select("*")
        .limit(50);
      setChatLogs(chatData || []);

      // 5. Fetch Habits count
      const { count: habitCount } = await supabase
        .from("habits")
        .select("*", { count: "exact", head: true });

      setAnalytics({
        totalUsers: usersData?.length || 0,
        totalDietPlans: dietData?.length || 0,
        totalWorkoutPlans: workoutData?.length || 0,
        totalHabitsLogged: habitCount || 0,
      });
    } catch (err) {
      console.error("Admin fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivateUser = async (userId, currentRole) => {
    const newRole = currentRole === "deactivated" ? "user" : "deactivated";
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId);

      if (error) throw error;

      // Log admin action
      await supabase.from("admin_logs").insert({
        admin_id: user.id,
        action: `Set user status to ${newRole}`,
        target_user_id: userId,
      });

      setStatusMsg(`Updated user status to ${newRole}`);
      await fetchAdminData();
    } catch (err) {
      setStatusMsg(`Error updating user: ${err.message}`);
    }
  };

  if (profile?.role !== "admin") {
    return (
      <div
        className="page-shell"
        style={{ maxWidth: "640px", color: "#dc2626" }}
      >
        <h3 className="page-title">⛔ Access Denied</h3>
        <p className="page-subtitle">
          You do not have administrator permissions. Please log in with an admin
          account.
        </p>
      </div>
    );
  }

  const filteredUsers = usersList.filter(
    (u) =>
      u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.goal?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="page-shell" style={{ maxWidth: "980px" }}>
      <h2 className="page-title">⚙️ Admin Command Panel</h2>
      <p className="page-subtitle">
        System monitoring, user management, and analytics overview.
      </p>

      {statusMsg && (
        <div
          className="page-message"
          style={{
            background: "rgba(245, 158, 11, 0.14)",
            borderColor: "rgba(245, 158, 11, 0.2)",
            color: "var(--text)",
          }}
        >
          {statusMsg}
        </div>
      )}

      {/* Tab Controls */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
          borderBottom: "2px solid #ccc",
          paddingBottom: "10px",
        }}
      >
        <button
          onClick={() => setActiveTab("analytics")}
          style={{ fontWeight: activeTab === "analytics" ? "bold" : "normal" }}
        >
          📈 Analytics
        </button>
        <button
          onClick={() => setActiveTab("users")}
          style={{ fontWeight: activeTab === "users" ? "bold" : "normal" }}
        >
          👥 Users Management
        </button>
        <button
          onClick={() => setActiveTab("plans")}
          style={{ fontWeight: activeTab === "plans" ? "bold" : "normal" }}
        >
          📋 AI Plans Monitor
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          style={{ fontWeight: activeTab === "chat" ? "bold" : "normal" }}
        >
          💬 Chat Moderation
        </button>
      </div>

      {loading && <p>Loading admin data...</p>}

      {/* Tab 1: Analytics */}
      {activeTab === "analytics" && (
        <div>
          <h3>System High-Level Analytics</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "15px",
            }}
          >
            <div className="page-card" style={{ textAlign: "center" }}>
              <small>Total Users</small>
              <h2>{analytics.totalUsers}</h2>
            </div>
            <div className="page-card" style={{ textAlign: "center" }}>
              <small>Diet Plans Generated</small>
              <h2>{analytics.totalDietPlans}</h2>
            </div>
            <div className="page-card" style={{ textAlign: "center" }}>
              <small>Workout Plans Generated</small>
              <h2>{analytics.totalWorkoutPlans}</h2>
            </div>
            <div className="page-card" style={{ textAlign: "center" }}>
              <small>Habit Records Logged</small>
              <h2>{analytics.totalHabitsLogged}</h2>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Users Management */}
      {activeTab === "users" && (
        <div>
          <h3>Registered System Users</h3>
          <input
            type="text"
            placeholder="Search user by name or goal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: "300px", padding: "8px", marginBottom: "15px" }}
          />

          <table
            border="1"
            cellPadding="8"
            style={{ width: "100%", borderCollapse: "collapse" }}
          >
            <thead>
              <tr style={{ background: "#eee" }}>
                <th>User ID</th>
                <th>Name</th>
                <th>Goal</th>
                <th>Height / Weight</th>
                <th>Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <code>{u.id.substring(0, 8)}...</code>
                  </td>
                  <td>
                    <strong>{u.name || "Unnamed"}</strong>
                  </td>
                  <td>{u.goal || "-"}</td>
                  <td>{u.height ? `${u.height}cm / ${u.weight}kg` : "-"}</td>
                  <td>
                    <span
                      style={{
                        color:
                          u.role === "admin"
                            ? "red"
                            : u.role === "deactivated"
                              ? "gray"
                              : "green",
                      }}
                    >
                      {u.role || "user"}
                    </span>
                  </td>
                  <td>
                    {u.id !== user.id && (
                      <button
                        onClick={() => handleDeactivateUser(u.id, u.role)}
                      >
                        {u.role === "deactivated" ? "Reactivate" : "Deactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: AI Plans Monitor */}
      {activeTab === "plans" && (
        <div>
          <h3>AI Generated Diet Plans ({dietPlansList.length})</h3>
          <ul>
            {dietPlansList.map((plan) => (
              <li key={plan.id} style={{ marginBottom: "8px" }}>
                <strong>User ID:</strong> {plan.user_id.substring(0, 8)}... |
                <strong> Plan Title:</strong>{" "}
                {plan.plan_data?.title || "Diet Plan"} (
                {plan.plan_data?.totalCalories} kcal)
              </li>
            ))}
          </ul>

          <h3>AI Generated Workout Plans ({workoutPlansList.length})</h3>
          <ul>
            {workoutPlansList.map((plan) => (
              <li key={plan.id} style={{ marginBottom: "8px" }}>
                <strong>User ID:</strong> {plan.user_id.substring(0, 8)}... |
                <strong> Workout Title:</strong>{" "}
                {plan.plan_data?.title || "Workout Plan"}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tab 4: Chat Moderation */}
      {activeTab === "chat" && (
        <div>
          <h3>Recent Chat Logs</h3>
          <div
            style={{
              maxHeight: "350px",
              overflowY: "auto",
              border: "1px solid #ccc",
              padding: "10px",
            }}
          >
            {chatLogs.map((log) => (
              <div
                key={log.id}
                style={{
                  marginBottom: "10px",
                  borderBottom: "1px solid #eee",
                  paddingBottom: "5px",
                }}
              >
                <small style={{ color: "#666" }}>
                  [{new Date(log.created_at).toLocaleTimeString()}] User:{" "}
                  {log.user_id.substring(0, 6)}... ({log.role})
                </small>
                <div>{log.message}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
