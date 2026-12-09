
import { useEffect, useState } from "react";
import "./App.css";
import { io } from "socket.io-client";

const loadSavedData = (key, defaultValue) => {
  try {
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : defaultValue;
  } catch (error) {
    console.error("Could not load saved data:", error);
    return defaultValue;
  }
};

// =========================================
// CALENDAR COMPONENT
// =========================================


function CalendarView({ tasks }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState("");

  const today = new Date();

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const todayString = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const formatDate = (day) => {
    const date = new Date(year, month, day);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
    setSelectedDate("");
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
    setSelectedDate("");
  };

  const goToToday = () => {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(todayString);
  };

  const selectedTasks = tasks.filter(
    (task) => task.dueDate === selectedDate
  );

  return (
    <section className="calendar-section">
      <div className="section-heading">
        <div>
          <h2>Calendar</h2>
          <p className="task-subtitle">
            Keep track of your deadlines.
          </p>
        </div>

        <div className="calendar-navigation">
          <button onClick={goToPreviousMonth}>â€¹</button>

          <h3>{monthName}</h3>

          <button onClick={goToNextMonth}>â€º</button>

          <button
            className="calendar-today-btn"
            onClick={goToToday}
          >
            Today
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
          (day) => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          )
        )}

        {Array.from({ length: firstDay }).map((_, index) => (
          <div
            className="calendar-day empty-day"
            key={`empty-${index}`}
          />
        ))}

        {Array.from({ length: daysInMonth }).map((_, index) => {
          const day = index + 1;
          const dateString = formatDate(day);

          const dayTasks = tasks.filter(
            (task) => task.dueDate === dateString
          );

          const isToday = dateString === todayString;
          const isSelected = selectedDate === dateString;

          return (
            <button
              className={`calendar-day ${
                isSelected ? "selected-day" : ""
              } ${dayTasks.length > 0 ? "has-tasks" : ""} ${
                isToday ? "today-day" : ""
              }`}
              key={day}
              onClick={() => setSelectedDate(dateString)}
            >
              <span className="calendar-date-number">
                {day}
              </span>

              {isToday && (
                <span className="today-label">
                  Today
                </span>
              )}

              {dayTasks.length > 0 && (
                <span className="calendar-task-count">
                  {dayTasks.length}{" "}
                  {dayTasks.length === 1 ? "task" : "tasks"}
                </span>
              )}

              {dayTasks.slice(0, 2).map((task) => (
                <span
                  className="calendar-task-name"
                  key={task.id}
                >
                  {task.name}
                </span>
              ))}

              {dayTasks.length > 2 && (
                <span className="calendar-more">
                  +{dayTasks.length - 2} more
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedDate && (
        <div className="calendar-selected-tasks">
          <h3>
            Tasks for{" "}
            {new Date(`${selectedDate}T00:00:00`).toLocaleDateString(
              "en-IN",
              {
                day: "numeric",
                month: "long",
                year: "numeric",
              }
            )}
          </h3>

          {selectedTasks.length === 0 ? (
            <p>No tasks scheduled for this date.</p>
          ) : (
            selectedTasks.map((task) => (
              <div className="calendar-task-item" key={task.id}>
                <div>
                  <strong>{task.name}</strong>
                  <p>{task.project}</p>
                </div>

                <span
                  className={`priority-badge priority-${(
                    task.priority || "Medium"
                  ).toLowerCase()}`}
                >
                  {task.priority || "Medium"}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// DASHBOARD ANALYTICS COMPONENT
// =========================================

function DashboardAnalytics({ tasks, projects }) {
  const total = tasks.length;

  const todo = tasks.filter(
    (task) => task.status === "To Do"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const high = tasks.filter(
    (task) => task.priority === "High"
  ).length;

  const medium = tasks.filter(
    (task) => task.priority === "Medium"
  ).length;

  const low = tasks.filter(
    (task) => task.priority === "Low"
  ).length;

  const completedAngle = total ? (completed / total) * 360 : 0;
  const progressAngle = total ? (inProgress / total) * 360 : 0;
  const todoAngle = total ? (todo / total) * 360 : 0;

  const donutStyle = {
    background: total === 0
  ? "rgba(255,255,255,0.08)"
  : `conic-gradient(
      #45d6a0 0deg ${completedAngle}deg,
      #48d9ff ${completedAngle}deg ${completedAngle + progressAngle}deg,
      #ffbd69 ${completedAngle + progressAngle}deg 360deg
    )`,
  };

  const priorityItems = [
    { name: "High", count: high, color: "#ff718d" },
    { name: "Medium", count: medium, color: "#ffbd69" },
    { name: "Low", count: low, color: "#48d9ff" },
  ];

  return (
    <div className="dashboard-panel analytics-dashboard-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Workspace Analytics ðŸ“Š</h2>
          <p>Understand your team's performance.</p>
        </div>
        <span className="dashboard-panel-icon">ðŸ“ˆ</span>
      </div>

      {/* TASK DISTRIBUTION */}
      <div className="analytics-section">
        <h3>Task Distribution</h3>

        <div className="analytics-donut-layout">
          <div className="analytics-donut" style={donutStyle}>
            <div className="analytics-donut-inner">
              <strong>{total}</strong>
              <span>Total Tasks</span>
            </div>
          </div>

          <div className="analytics-legend">
            <div>
              <span className="analytics-legend-dot todo-color" />
              <span>To Do</span>
              <strong>{todo}</strong>
            </div>

            <div>
              <span className="analytics-legend-dot progress-color" />
              <span>In Progress</span>
              <strong>{inProgress}</strong>
            </div>

            <div>
              <span className="analytics-legend-dot completed-color" />
              <span>Completed</span>
              <strong>{completed}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* PRIORITY BREAKDOWN */}
      <div className="analytics-section">
        <h3>Tasks by Priority</h3>

        <div className="analytics-priority-list">
          {priorityItems.map((item) => (
            <div className="analytics-priority-item" key={item.name}>
              <div className="analytics-priority-heading">
                <span>{item.name}</span>
                <strong>{item.count}</strong>
              </div>

              <div className="analytics-bar-track">
                <div
                  className="analytics-bar-fill"
                  style={{
                    width: `${total ? (item.count / total) * 100 : 0}%`,
                    background: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PROJECT PERFORMANCE */}
      <div className="analytics-section">
        <h3>Project Performance</h3>

        {projects.length === 0 ? (
          <p className="analytics-empty">
            Create a project to see its progress here.
          </p>
        ) : (
          <div className="analytics-project-list">
            {projects.slice(0, 4).map((project) => {
              const progress = Math.min(
                100,
                Math.max(0, Number(project.progress) || 0)
              );

              return (
                <div
                  className="analytics-project-item"
                  key={project.name}
                >
                  <div className="analytics-project-heading">
                    <span>{project.name}</span>
                    <strong>{progress}%</strong>
                  </div>

                  <div className="analytics-bar-track">
                    <div
                      className="analytics-bar-fill project-analytics-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}


// =========================================
// MAIN APP
// =========================================


function MessagesView({ authToken, authUser }) {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [draft, setDraft] = useState("");
  const [messagesByUser, setMessagesByUser] = useState({});
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");

  // Load registered users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(
          "https://teamflow-9o6j.onrender.com/api/messages/users",
          {
            headers: {
              Authorization: `Bearer ${authToken}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load users");
        }

        setUsers(data.users);

        if (data.users.length > 0) {
          setSelectedUserId(String(data.users[0]._id));
        }

      } catch (error) {
        setError(error.message);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [authToken]);

  // Load conversation from MongoDB
  useEffect(() => {
    if (!selectedUserId) return;

    let cancelled = false;

    const fetchMessages = async () => {
      setLoadingMessages(true);

      try {
        const response = await fetch(
          `https://teamflow-9o6j.onrender.com/api/messages/${selectedUserId}`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load messages");
        }

        if (!cancelled) {
          setMessagesByUser((prev) => ({
            ...prev,
            [selectedUserId]: data.messages
          }));
        }

      } catch (error) {
        if (!cancelled) {
          setError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoadingMessages(false);
        }
      }
    };

    fetchMessages();

    return () => {
      cancelled = true;
    };
  }, [selectedUserId, authToken]);

  // Connect to authenticated Socket.IO server
  useEffect(() => {
    if (!authToken || !authUser?.id) return;

    const socket = io("https://teamflow-9o6j.onrender.com", {
      auth: {
        token: authToken
      }
    });

    socket.on("connect", () => {
      console.log("Connected to TeamFlow messaging!");
    });

    socket.on("connect_error", (error) => {
      console.error("Messaging connection error:", error.message);
    });

    // Receive messages sent by other users
    socket.on("newMessage", (message) => {
      const senderId =
        typeof message.sender === "object"
          ? message.sender?._id
          : message.sender;

      const recipientId =
        typeof message.recipient === "object"
          ? message.recipient?._id
          : message.recipient;

      const otherUserId =
        String(senderId) === String(authUser.id)
          ? String(recipientId)
          : String(senderId);

      setMessagesByUser((prev) => {
        const existing = prev[otherUserId] || [];

        // Avoid adding duplicate messages
        if (existing.some((item) => item._id === message._id)) {
          return prev;
        }

        return {
          ...prev,
          [otherUserId]: [...existing, message]
        };
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [authToken, authUser?.id]);

  const selectedUser = users.find(
    (user) => String(user._id) === String(selectedUserId)
  );

  const currentMessages = messagesByUser[selectedUserId] || [];

  // Send message to MongoDB
  const sendMessage = async (e) => {
    e.preventDefault();

    if (!draft.trim() || !selectedUser) return;

    const messageText = draft.trim();

    try {
      const response = await fetch(
        `https://teamflow-9o6j.onrender.com/api/messages/${selectedUserId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify({
            text: messageText
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not send message");
      }

      setMessagesByUser((prev) => {
        const existing = prev[selectedUserId] || [];

        if (existing.some((item) => item._id === data.message._id)) {
          return prev;
        }

        return {
          ...prev,
          [selectedUserId]: [...existing, data.message]
        };
      });

      setDraft("");
      setError("");

    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <section className="messages-app">
      <div className="messages-heading">
        <div>
          <h2>Team Messages ðŸ’¬</h2>
          <p>Stay connected with your team.</p>
        </div>

        <span>{users.length} registered users</span>
      </div>

      {error && (
        <p className="messages-empty">{error}</p>
      )}

      <div className="messages-layout">
        <aside className="messages-contacts">
          <h3>Conversations</h3>

          {loadingUsers ? (
            <p className="messages-empty">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="messages-empty">
              No other registered users yet.
              Ask a teammate to create a TeamFlow account!
            </p>
          ) : (
            users.map((user) => {
              const key = String(user._id);
              const memberMessages = messagesByUser[key] || [];
              const lastMessage =
                memberMessages[memberMessages.length - 1];

              return (
                <button
                  key={key}
                  className={`message-contact ${
                    selectedUserId === key ? "selected" : ""
                  }`}
                  onClick={() => setSelectedUserId(key)}
                >
                  <div className="message-avatar-wrapper">
                    <div className="message-avatar">
                      {user.name?.charAt(0).toUpperCase() || "?"}
                    </div>
                    <span className="message-online-indicator"></span>
                  </div>

                  <div className="message-contact-info">
                    <strong>{user.name}</strong>

                    <span>
                      {lastMessage
                        ? lastMessage.text
                        : user.role || user.email}
                    </span>
                  </div>

                  <div className="message-contact-meta">
                    {lastMessage && (
                      <span className="message-last-time">
                        {new Date(
                          lastMessage.createdAt
                        ).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </aside>

        <div className="messages-chat">
          {selectedUser ? (
            <>
              <div className="messages-chat-header">
                <div className="message-avatar">
                  {selectedUser.name?.charAt(0).toUpperCase() || "?"}
                </div>

                <div>
                  <h3>{selectedUser.name}</h3>
                  <span>{selectedUser.role || "Team Member"}</span>
                </div>
              </div>

              <div className="messages-chat-body">
                {loadingMessages ? (
                  <div className="messages-empty-chat">
                    <p>Loading conversation...</p>
                  </div>
                ) : currentMessages.length === 0 ? (
                  <div className="messages-empty-chat">
                    <div>ðŸ‘‹</div>
                    <h3>Start a conversation!</h3>
                    <p>
                      Send your first message to {selectedUser.name}.
                    </p>
                  </div>
                ) : (
                  currentMessages.map((message) => {
                    const senderId =
                      typeof message.sender === "object"
                        ? message.sender?._id
                        : message.sender;

                    const isMine =
                      String(senderId) === String(authUser.id);

                    return (
                      <div
                        className={`message-row ${
                          isMine ? "sent" : "received"
                        }`}
                        key={message._id}
                      >
                        <div className="message-bubble">
                          <p>{message.text}</p>

                          <span>
                            {new Date(
                              message.createdAt
                            ).toLocaleTimeString("en-IN", {
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                className="messages-input-area"
                onSubmit={sendMessage}
              >
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />

                <button type="submit" disabled={!draft.trim()}>
                  Send âž¤
                </button>
              </form>
            </>
          ) : (
            <div className="messages-empty-chat">
              <div>ðŸ’¬</div>
              <h3>No conversations yet</h3>
              <p>Register another account to start chatting.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}


// =========================================
// LOGIN AND REGISTER COMPONENT
// =========================================

function AuthPage({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "login" : "register";

      const response = await fetch(
        `https://teamflow-9o6j.onrender.com/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(
            isLogin
              ? { email, password }
              : { name, email, password }
          )
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("teamflow_token", data.token);
      localStorage.setItem("teamflow_user", JSON.stringify(data.user));

      onAuthSuccess(data.user, data.token);

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server. Make sure your backend is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">âœ¦ TeamFlow</div>

        <div className="auth-heading">
          <h1>{isLogin ? "Welcome back!" : "Create your account"}</h1>
          <p>
            {isLogin
              ? "Sign in to continue to your workspace."
              : "Join TeamFlow and organize your work."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {error && <div className="auth-error">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isLogin
              ? "Sign In â†’"
              : "Create Account â†’"}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? "Don't have an account?" : "Already have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setPassword("");
            }}
          >
            {isLogin ? "Create Account" : "Sign In"}
          </button>
        </div>

        <p className="auth-footer">
          Secure authentication powered by TeamFlow.
        </p>
      </div>
    </div>
  );
}


function App() {
  // Page navigation
  const [activeSection, setActiveSection] = useState("Dashboard");

  // Authentication
  const [authToken, setAuthToken] = useState(
    () => localStorage.getItem("teamflow_token")
  );

  const [authUser, setAuthUser] = useState(() =>
    loadSavedData("teamflow_user", null)
  );

  const handleAuthSuccess = (user, token) => {
    setAuthUser(user);
    setAuthToken(token);
  };

  const handleLogout = () => {
    localStorage.removeItem("teamflow_token");
    localStorage.removeItem("teamflow_user");
    setAuthToken(null);
    setAuthUser(null);
  };

// LOAD WORKSPACE DATA FROM MONGODB
useEffect(() => {
    if (!authToken) {
        setWorkspaceLoaded(false);
        return;
    }

    const loadWorkspace = async () => {
        setWorkspaceLoaded(false);

        try {
            const response = await fetch(
                "https://teamflow-9o6j.onrender.com/api/workspace",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not load workspace");
            }

            // If this is a new workspace, migrate existing browser data
            if (data.isNew) {
                const savedProjects = loadSavedData("teamflow_projects", []);
                const savedTasks = loadSavedData("teamflow_tasks", []);
                const savedMembers = loadSavedData("teamflow_members", []);

                const saveResponse = await fetch(
                    "https://teamflow-9o6j.onrender.com/api/workspace",
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${authToken}`
                        },
                        body: JSON.stringify({
                            projects: savedProjects,
                            tasks: savedTasks,
                            teamMembers: savedMembers
                        })
                    }
                );

                const savedData = await saveResponse.json();

                if (!saveResponse.ok || !savedData.success) {
                    throw new Error(savedData.message || "Could not migrate workspace");
                }

                setProjects(savedProjects);
                setTasks(savedTasks);
                setTeamMembers(savedMembers);

            } else {
                // Existing MongoDB data takes priority
                setProjects(data.workspace.projects || []);
                setTasks(data.workspace.tasks || []);
                setTeamMembers(data.workspace.teamMembers || []);
            }

            setWorkspaceLoaded(true);
            console.log("Workspace loaded successfully!");

        } catch (error) {
            console.error("Workspace loading error:", error.message);
        }
    };

    loadWorkspace();
}, [authToken]);


  const [theme, setTheme] = useState(() => {
  return localStorage.getItem("teamflow-theme") || "dark";
});

useEffect(() => {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("teamflow-theme", theme);
}, [theme]);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);

  // Editing states
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingProjectName, setEditingProjectName] = useState(null);

  // Project form states
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  // Task form states
  const [taskName, setTaskName] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [taskProject, setTaskProject] = useState("");
  const [taskPriority, setTaskPriority] = useState("Medium");
  const [taskStatus, setTaskStatus] = useState("To Do");
  const [taskAssignee, setTaskAssignee] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");

  // Task search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  // Team member form states
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("Developer");

  // Projects
  const [projects, setProjects] = useState(() =>
    loadSavedData("teamflow_projects", [
      {
        name: "Website Redesign",
        description: "Redesigning the company website.",
        progress: 75,
        icon: "ðŸŽ¨",
      },
      {
        name: "Mobile Application",
        description: "Building a new mobile experience.",
        progress: 45,
        icon: "ðŸ“±",
      },
      {
        name: "Marketing Campaign",
        description: "Planning the next campaign launch.",
        progress: 90,
        icon: "ðŸš€",
      },
    ])
  );

  // Tasks
  const [tasks, setTasks] = useState(() =>
    loadSavedData("teamflow_tasks", [
      {
        id: 1,
        name: "Design homepage",
        description: "Create the homepage layout.",
        project: "Website Redesign",
        priority: "High",
        status: "In Progress",
      },
      {
        id: 2,
        name: "Develop login page",
        description: "Build the user login interface.",
        project: "Mobile Application",
        priority: "Medium",
        status: "To Do",
      },
      {
        id: 3,
        name: "Prepare campaign content",
        description: "Write content for the campaign.",
        project: "Marketing Campaign",
        priority: "Low",
        status: "Completed",
      },
    ])
  );

  // Team members
  const [teamMembers, setTeamMembers] = useState(() =>
    loadSavedData("teamflow_members", [
      {
        id: 1,
        name: "Vijayashree",
        email: "vijayashree@example.com",
        role: "Administrator",
      },
      {
        id: 2,
        name: "Rahul",
        email: "rahul@example.com",
        role: "Developer",
      },
      {
        id: 3,
        name: "Priya",
        email: "priya@example.com",
        role: "UI/UX Designer",
      },
    ])
  );
  const [workspaceLoaded, setWorkspaceLoaded] = useState(false);

  // Automatically save data
  useEffect(() => {
    localStorage.setItem("teamflow_projects", JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem("teamflow_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("teamflow_members", JSON.stringify(teamMembers));
  }, [teamMembers]);

// SAVE WORKSPACE DATA TO MONGODB
useEffect(() => {
    if (!authToken || !workspaceLoaded) {
        return;
    }

    const saveWorkspace = async () => {
        try {
            const response = await fetch(
                "https://teamflow-9o6j.onrender.com/api/workspace",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${authToken}`
                    },
                    body: JSON.stringify({
                        projects,
                        tasks,
                        teamMembers
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Workspace save failed");
            }

            console.log("Workspace saved to MongoDB!");
        } catch (error) {
            console.error("Workspace saving error:", error.message);
        }
    };

    saveWorkspace();
}, [projects, tasks, teamMembers, authToken, workspaceLoaded]);


  // =========================================
  // PROJECT FUNCTIONS
  // =========================================

  const resetProjectForm = () => {
    setProjectName("");
    setProjectDescription("");
    setEditingProjectName(null);
    setShowModal(false);
  };

  const saveProject = (e) => {
    e.preventDefault();

    const trimmedName = projectName.trim();

    if (!trimmedName) {
      alert("Please enter a project name!");
      return;
    }

    const duplicate = projects.some(
      (project) =>
        project.name.toLowerCase() === trimmedName.toLowerCase() &&
        project.name !== editingProjectName
    );

    if (duplicate) {
      alert("A project with this name already exists!");
      return;
    }

    if (editingProjectName !== null) {
      setProjects((previous) =>
        previous.map((project) =>
          project.name === editingProjectName
            ? {
                ...project,
                name: trimmedName,
                description:
                  projectDescription.trim() || "No description added.",
              }
            : project
        )
      );

      if (editingProjectName !== trimmedName) {
        setTasks((previous) =>
          previous.map((task) =>
            task.project === editingProjectName
              ? { ...task, project: trimmedName }
              : task
          )
        );
      }
    } else {
      const newProject = {
        name: trimmedName,
        description:
          projectDescription.trim() || "No description added.",
        progress: 0,
        icon: "ðŸ“",
      };

      setProjects((previous) => [...previous, newProject]);
    }

    resetProjectForm();
  };

  const openEditProject = (project) => {
    setEditingProjectName(project.name);
    setProjectName(project.name);
    setProjectDescription(project.description);
    setShowModal(true);
  };

  const deleteProject = (name) => {
    const confirmed = window.confirm(
      `Delete "${name}" and all tasks assigned to it?`
    );

    if (confirmed) {
      setProjects((previous) =>
        previous.filter((project) => project.name !== name)
      );

      setTasks((previous) =>
        previous.filter((task) => task.project !== name)
      );
    }
  };

  const updateProjectProgress = (name, progress) => {
    setProjects((previous) =>
      previous.map((project) =>
        project.name === name
          ? { ...project, progress: Number(progress) }
          : project
      )
    );
  };

  // =========================================
  // TEAM MEMBER FUNCTIONS
  // =========================================

  const addTeamMember = (e) => {
    e.preventDefault();

    if (!memberName.trim() || !memberEmail.trim()) {
      alert("Please enter the member name and email!");
      return;
    }

    const emailExists = teamMembers.some(
      (member) =>
        member.email.toLowerCase() ===
        memberEmail.trim().toLowerCase()
    );

    if (emailExists) {
      alert("This email is already registered!");
      return;
    }

    const newMember = {
      id: Date.now(),
      name: memberName.trim(),
      email: memberEmail.trim(),
      role: memberRole,
    };

    setTeamMembers((previous) => [...previous, newMember]);

    setMemberName("");
    setMemberEmail("");
    setMemberRole("Developer");
    setShowMemberModal(false);
  };

  const closeMemberModal = () => {
    setMemberName("");
    setMemberEmail("");
    setMemberRole("Developer");
    setShowMemberModal(false);
  };

  // =========================================
  // TASK FUNCTIONS
  // =========================================

  const resetTaskForm = () => {
    setTaskName("");
    setTaskDescription("");
    setTaskProject("");
    setTaskPriority("Medium");
    setTaskStatus("To Do");
    setTaskAssignee("");
    setTaskDueDate("");
    setEditingTaskId(null);
    setShowTaskModal(false);
  };

  const openEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskName(task.name);
    setTaskDescription(task.description);
    setTaskProject(task.project);
    setTaskPriority(task.priority);
    setTaskStatus(task.status);
    setTaskAssignee(
      task.assignedTo ? String(task.assignedTo) : ""
    );
    setTaskDueDate(task.dueDate || "");
    setShowTaskModal(true);
  };

  const saveTask = (e) => {
    e.preventDefault();

    if (!taskName.trim()) {
      alert("Please enter a task name!");
      return;
    }

    if (!taskProject) {
      alert("Please select a project!");
      return;
    }

    const assignedMemberId = taskAssignee
      ? Number(taskAssignee)
      : null;

    if (editingTaskId !== null) {
      setTasks((previous) =>
        previous.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                name: taskName.trim(),
                description:
                  taskDescription.trim() || "No description added.",
                project: taskProject,
                priority: taskPriority,
                status: taskStatus,
                assignedTo: assignedMemberId,
                dueDate: taskDueDate,
              }
            : task
        )
      );
    } else {
      const newTask = {
        id: Date.now(),
        name: taskName.trim(),
        description:
          taskDescription.trim() || "No description added.",
        project: taskProject,
        priority: taskPriority,
        status: taskStatus,
        assignedTo: assignedMemberId,
        dueDate: taskDueDate,
      };

      setTasks((previous) => [...previous, newTask]);
    }

    resetTaskForm();
  };

  const updateTaskStatus = (id, newStatus) => {
    setTasks((previous) =>
      previous.map((task) =>
        task.id === id ? { ...task, status: newStatus } : task
      )
    );
  };

  const deleteTask = (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );
    }
  };

  // Search and filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (task.description || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesPriority =
      filterPriority === "All" || task.priority === filterPriority;

    const matchesStatus =
      filterStatus === "All" || task.status === filterStatus;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  // Format due date
  const formatDueDate = (date) => {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  // Dashboard statistics
  const activeTasks = tasks.filter(
    (task) => task.status !== "Completed"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  // =========================================
  // MAIN UI
  // =========================================

   if (!authToken || !authUser) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2 className="logo">âœ¦ TeamFlow</h2>

        <p className="menu-title">WORKSPACE</p>

        <nav>
          <a
            className={activeSection === "Dashboard" ? "active" : ""}
            onClick={() => setActiveSection("Dashboard")}
          >
            â–¦ Dashboard
          </a>

          <a
            className={activeSection === "Calendar" ? "active" : ""}
            onClick={() => setActiveSection("Calendar")}
          >
            ðŸ“… Calendar
          </a>

          <a
  className={activeSection === "Projects" ? "active" : ""}
  onClick={() => setActiveSection("Projects")}
>
  ðŸ“ Projects
</a>
          <a
  className={activeSection === "My Tasks" ? "active" : ""}
  onClick={() => setActiveSection("My Tasks")}
>
  âœ“ My Tasks
</a>
         <a
  className={activeSection === "Team Members" ? "active" : ""}
  onClick={() => setActiveSection("Team Members")}
>
  ðŸ‘¥ Team Members
</a>
          <a
  className={activeSection === "Messages" ? "active" : ""}
  onClick={() => setActiveSection("Messages")}
>
  ðŸ’¬ Messages
</a>
        </nav>

        <p className="menu-title">GENERAL</p>

        <nav>
          <a
  className={activeSection === "Notifications" ? "active" : ""}
  onClick={() => setActiveSection("Notifications")}
>
  ðŸ”” Notifications
</a>
          <a
  className={activeSection === "Settings" ? "active" : ""}
  onClick={() => setActiveSection("Settings")}
>
  âš™ï¸ Settings
</a>
        </nav>

<div className="profile">
  <div className="avatar">
    {authUser?.name?.charAt(0).toUpperCase() || "U"}
  </div>

  <div>
    <h4>{authUser?.name || "User"}</h4>
    <p>{authUser?.role || "Member"}</p>
  </div>

  <button
    className="auth-logout-btn"
    onClick={handleLogout}
    title="Logout"
  >
    â†ª
  </button>
</div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main">
        <header className="topbar">
          <div>
            <h2>{activeSection}</h2>
            <p>
              {activeSection === "Dashboard"
                ? "Welcome back! Here's your workspace overview."
                : "Keep track of your tasks and deadlines."}
            </p>
          </div>

          {activeSection === "Dashboard" && (
            <button
              className="create-btn"
              onClick={() => setShowModal(true)}
            >
              + Create Project
            </button>
          )}
        </header>

        {/* =====================================
            DASHBOARD PAGE
        ===================================== */}

        
{activeSection === "Dashboard" && (
  <section className="attractive-dashboard-page">

    {/* WELCOME BANNER */}
    <div className="dashboard-welcome">
      <div>
        <span className="dashboard-eyebrow">YOUR WORKSPACE</span>
        <h1>Let's make things happen! âœ¨</h1>
        <p>
          Here's what's happening across your workspace today.
          Keep moving forward!
        </p>
      </div>

      <div className="dashboard-welcome-icon">ðŸš€</div>
    </div>

    {/* STATISTICS */}
    <div className="dashboard-stat-grid">

      <div className="dashboard-stat-card purple-stat">
        <div className="dashboard-stat-top">
          <span>Total Projects</span>
          <div className="dashboard-stat-icon">ðŸ“</div>
        </div>
        <h2>{projects.length}</h2>
        <p>Your workspace projects</p>
      </div>

      <div className="dashboard-stat-card blue-stat">
        <div className="dashboard-stat-top">
          <span>Active Tasks</span>
          <div className="dashboard-stat-icon">âš¡</div>
        </div>
        <h2>{activeTasks}</h2>
        <p>Tasks waiting to be completed</p>
      </div>

      <div className="dashboard-stat-card green-stat">
        <div className="dashboard-stat-top">
          <span>Completed Tasks</span>
          <div className="dashboard-stat-icon">âœ“</div>
        </div>
        <h2>{completedTasks}</h2>
        <p>Successfully completed</p>
      </div>

      <div className="dashboard-stat-card orange-stat">
        <div className="dashboard-stat-top">
          <span>Team Members</span>
          <div className="dashboard-stat-icon">ðŸ‘¥</div>
        </div>
        <h2>{teamMembers.length}</h2>
        <p>People in your workspace</p>
      </div>

    </div>

    {/* TASK ANALYTICS AND QUICK ACTIONS */}
    <div className="dashboard-middle-grid">

      <DashboardAnalytics
  tasks={tasks}
  projects={projects}
/>

      {/* QUICK ACTIONS */}
      <div className="dashboard-panel quick-actions-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>What would you like to do?</p>
          </div>
          <span className="dashboard-panel-icon">âš¡</span>
        </div>

        <button
          className="dashboard-action-button action-purple"
          onClick={() => {
            setProjectName("");
            setProjectDescription("");
            setEditingProjectName(null);
            setShowModal(true);
          }}
        >
          <span>ðŸ“</span>
          <div>
            <strong>Create Project</strong>
            <small>Start something new</small>
          </div>
          <span className="action-arrow">â†’</span>
        </button>

        <button
          className="dashboard-action-button action-blue"
          onClick={() => {
            resetTaskForm();
            setShowTaskModal(true);
          }}
        >
          <span>ðŸ“</span>
          <div>
            <strong>Create Task</strong>
            <small>Add work to your board</small>
          </div>
          <span className="action-arrow">â†’</span>
        </button>

        <button
          className="dashboard-action-button action-green"
          onClick={() => setShowMemberModal(true)}
        >
          <span>ðŸ‘¥</span>
          <div>
            <strong>Add Team Member</strong>
            <small>Grow your team</small>
          </div>
          <span className="action-arrow">â†’</span>
        </button>

      </div>
    </div>

    {/* PROJECTS */}
    <div className="dashboard-panel dashboard-projects-panel">
      <div className="dashboard-panel-heading">
        <div>
          <h2>Project Progress ðŸš€</h2>
          <p>See how your projects are progressing.</p>
        </div>

        <button
          className="dashboard-view-button"
          onClick={() => setActiveSection("Projects")}
        >
          View All â†’
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="dashboard-empty">
          <span>ðŸ“</span>
          <p>No projects yet. Create your first project!</p>
        </div>
      ) : (
        <div className="dashboard-project-list">
          {projects.slice(0, 4).map((project, index) => {
            const progress = Math.min(
              100,
              Math.max(0, Number(project.progress) || 0)
            );

            const projectTasks = tasks.filter(
              (task) => task.project === project.name
            );

            return (
              <div className="dashboard-project-item" key={project.name}>
                <div className="dashboard-project-icon">
                  {project.icon || ["ðŸš€", "ðŸ’¡", "ðŸŽ¯", "ðŸŒŸ"][index % 4]}
                </div>

                <div className="dashboard-project-details">
                  <div className="dashboard-project-title">
                    <strong>{project.name}</strong>
                    <span>{progress}%</span>
                  </div>

                  <div className="dashboard-project-track">
                    <div
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <small>
                    {projectTasks.length} tasks Â· {progress === 100
                      ? "Completed"
                      : "In progress"}
                  </small>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>

    {/* DEADLINES AND TEAM */}
    <div className="dashboard-bottom-grid">

      {/* UPCOMING DEADLINES */}
      <div className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Upcoming Deadlines ðŸ“…</h2>
            <p>Tasks with scheduled due dates.</p>
          </div>

          <button
            className="dashboard-view-button"
            onClick={() => setActiveSection("My Tasks")}
          >
            View All â†’
          </button>
        </div>

        {tasks.filter((task) => task.dueDate).length === 0 ? (
          <div className="dashboard-empty">
            <span>ðŸŽ‰</span>
            <p>No deadlines scheduled yet.</p>
          </div>
        ) : (
          <div className="dashboard-deadline-list">
            {tasks
              .filter((task) => task.dueDate && task.status !== "Completed")
              .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
              .slice(0, 4)
              .map((task) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const due = new Date(`${task.dueDate}T00:00:00`);
                const isOverdue = due < today;

                return (
                  <div className="dashboard-deadline-item" key={task.id}>
                    <div className="deadline-date-icon">ðŸ“…</div>

                    <div className="deadline-details">
                      <strong>{task.name}</strong>
                      <small>{task.project}</small>
                    </div>

                    <span className={isOverdue
                      ? "deadline-overdue"
                      : "deadline-date"}>
                      {isOverdue ? "Overdue" : formatDueDate(task.dueDate)}
                    </span>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* TEAM OVERVIEW */}
      <div className="dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Your Team ðŸ‘¥</h2>
            <p>Meet your workspace members.</p>
          </div>

          <button
            className="dashboard-view-button"
            onClick={() => setActiveSection("Team Members")}
          >
            View All â†’
          </button>
        </div>

        {teamMembers.length === 0 ? (
          <div className="dashboard-empty">
            <span>ðŸ‘¥</span>
            <p>No team members yet.</p>
          </div>
        ) : (
          <div className="dashboard-team-list">
            {teamMembers.slice(0, 4).map((member, index) => (
              <div className="dashboard-team-item" key={member.id}>
                <div className={`dashboard-team-avatar avatar-color-${index % 4}`}>
                  {member.name.charAt(0).toUpperCase()}
                </div>

                <div className="dashboard-team-details">
                  <strong>{member.name}</strong>
                  <small>{member.role}</small>
                </div>

                <span className="team-member-online">
                  Member
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>

  </section>
)}

        {/* =====================================
    SEPARATE CALENDAR PAGE
===================================== */}

{activeSection === "Calendar" && (
  <CalendarView tasks={tasks} />
)}

        

{/* SEPARATE PROJECTS PAGE */}
{activeSection === "Projects" && (
  <section className="projects projects-page attractive-projects-page">
    <div className="section-heading">
      <div>
        <h2>Explore Your Projects âœ¨</h2>
        <p className="task-subtitle">
          Organize ideas, track progress, and bring your goals to life.
        </p>
      </div>

      <button
        className="create-btn"
        onClick={() => setShowModal(true)}
      >
        + Create Project
      </button>
    </div>

    <div className="project-overview">
      <div className="project-overview-card">
        <span>ðŸ“</span>
        <div>
          <strong>{projects.length}</strong>
          <p>Total Projects</p>
        </div>
      </div>

      <div className="project-overview-card">
        <span>âš¡</span>
        <div>
          <strong>
            {projects.filter((p) => Number(p.progress) > 0 && Number(p.progress) < 100).length}
          </strong>
          <p>In Progress</p>
        </div>
      </div>

      <div className="project-overview-card">
        <span>ðŸ†</span>
        <div>
          <strong>
            {projects.filter((p) => Number(p.progress) === 100).length}
          </strong>
          <p>Completed</p>
        </div>
      </div>
    </div>

    <div className="attractive-project-grid">
      {projects.length === 0 ? (
        <div className="project-empty-state">
          <span>ðŸš€</span>
          <h3>Your next big idea starts here!</h3>
          <p>Create your first project to get started.</p>
          <button
            className="create-btn"
            onClick={() => setShowModal(true)}
          >
            + Create First Project
          </button>
        </div>
      ) : (
        projects.map((project, index) => {
          const projectTasks = tasks.filter(
            (task) => task.project === project.name
          );

          const completedTasks = projectTasks.filter(
            (task) => task.status === "Completed"
          );

          const progress = Number(project.progress) || 0;

          const icons = ["ðŸš€", "ðŸ’¡", "ðŸŽ¯", "ðŸŒŸ", "ðŸ’»", "ðŸŽ¨"];

          return (
            <div className="attractive-project-card" key={project.id || project.name}>
              <div className="project-card-top">
                <div className="attractive-project-icon">
                  {icons[index % icons.length]}
                </div>

                <span className={`project-status ${progress === 100 ? "completed" : "active"}`}>
                  {progress === 100 ? "Completed" : "Active"}
                </span>
              </div>

              <h3>{project.name}</h3>

              <p className="attractive-project-description">
                {project.description || "No project description added yet."}
              </p>

              <div className="project-task-summary">
                <span>ðŸ“‹ {projectTasks.length} Tasks</span>
                <span>âœ“ {completedTasks.length} Completed</span>
              </div>

              <div className="project-progress-heading">
                <span>Project Progress</span>
                <strong>{progress}%</strong>
              </div>

              <div className="attractive-progress-track">
                <div
                  className="attractive-progress-fill"
                  style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                />
              </div>

              <label className="project-progress-label">
                Adjust progress
              </label>

              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) =>
                  updateProjectProgress(project.name, Number(e.target.value))
                }
                className="attractive-project-slider"
              />

              <div className="attractive-project-actions">
                <button
                  className="project-edit-btn"
                  onClick={() => openEditProject(project)}
                >
                  âœï¸ Edit
                </button>

                <button
                  className="project-delete-btn"
                  onClick={() => deleteProject(project.name)}
                >
                  ðŸ—‘ Delete
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  </section>
)}


{/* MY TASKS PAGE */}
{activeSection === "My Tasks" && (
  <section className="projects-page attractive-tasks-page">

    <div className="section-heading">
      <div>
        <h2>My Tasks âœ¨</h2>
        <p>Stay organized, track progress, and get things done.</p>
      </div>

      <button
        className="primary-btn"
        onClick={() => {
          resetTaskForm();
          setShowTaskModal(true);
        }}
      >
        + Create Task
      </button>
    </div>

    {/* TASK OVERVIEW */}
    <div className="task-overview">
      <div className="task-overview-card">
        <span>ðŸ“‹</span>
        <div>
          <strong>{tasks.length}</strong>
          <p>Total Tasks</p>
        </div>
      </div>

      <div className="task-overview-card">
        <span>âš¡</span>
        <div>
          <strong>
            {tasks.filter((t) => t.status === "In Progress").length}
          </strong>
          <p>In Progress</p>
        </div>
      </div>

      <div className="task-overview-card">
        <span>âœ…</span>
        <div>
          <strong>
            {tasks.filter((t) => t.status === "Completed").length}
          </strong>
          <p>Completed</p>
        </div>
      </div>

      <div className="task-overview-card">
        <span>ðŸ”¥</span>
        <div>
          <strong>
            {tasks.filter((t) => t.priority === "High").length}
          </strong>
          <p>High Priority</p>
        </div>
      </div>
    </div>

    {/* SEARCH AND FILTERS */}
    <div className="attractive-task-filters">
      <input
        type="text"
        className="task-search"
        placeholder="ðŸ” Search your tasks..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />

      <select
        value={filterPriority}
        onChange={(e) => setFilterPriority(e.target.value)}
      >
        <option value="All">All Priorities</option>
        <option value="High">High Priority</option>
        <option value="Medium">Medium Priority</option>
        <option value="Low">Low Priority</option>
      </select>

      <select
        value={filterStatus}
        onChange={(e) => setFilterStatus(e.target.value)}
      >
        <option value="All">All Statuses</option>
        <option value="To Do">To Do</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
      </select>

      <button
        className="task-reset-btn"
        onClick={() => {
          setSearchTerm("");
          setFilterPriority("All");
          setFilterStatus("All");
        }}
      >
        â†» Reset
      </button>
    </div>

    <div className="task-results-heading">
      <h3>Your Task Board</h3>
      <span>
        Showing {filteredTasks.length} of {tasks.length} tasks
      </span>
    </div>

    {/* TASK CARDS */}
    <div className="attractive-task-list">
      {filteredTasks.length === 0 ? (
        <div className="attractive-empty-tasks">
          <span>ðŸŽ¯</span>
          <h3>No tasks found</h3>
          <p>Try changing your filters or create a new task.</p>
        </div>
      ) : (
        filteredTasks.map((task) => {
          const project = projects.find(
            (p) => p.name === task.project
          );

          const member = teamMembers.find(
            (m) => String(m.id) === String(task.assignedTo)
          );

          return (
            <div
              className="attractive-task-card"
              key={task.id}
            >
              <div className={`task-color-strip ${(task.priority || "Medium").toLowerCase()}`} />

              <div className="attractive-task-main">
                <div className="attractive-task-top">
                  <div>
                    <h3>{task.name}</h3>
                    <p>{task.description || "No description provided."}</p>
                  </div>

                  <span className={`attractive-priority ${(task.priority || "Medium").toLowerCase()}`}>
                    {task.priority || "Medium"} Priority
                  </span>
                </div>

                <div className="attractive-task-meta">
                  <span>ðŸ“ {project ? project.name : task.project || "No Project"}</span>
                  <span>ðŸ‘¤ {member ? member.name : "Unassigned"}</span>

                  {task.dueDate && (
                    <span>ðŸ“… {formatDueDate(task.dueDate)}</span>
                  )}
                </div>

                <div className="attractive-task-bottom">
                  <select
                    className={`attractive-status-select ${(task.status || "To Do").toLowerCase().replace(" ", "-")}`}
                    value={task.status}
                    onChange={(e) =>
                      updateTaskStatus(task.id, e.target.value)
                    }
                  >
                    <option value="To Do">ðŸ•’ To Do</option>
                    <option value="In Progress">âš¡ In Progress</option>
                    <option value="Completed">âœ… Completed</option>
                  </select>

                  <div className="attractive-task-actions">
                    <button
                      onClick={() => openEditTask(task)}
                      title="Edit Task"
                    >
                      âœï¸ Edit
                    </button>

                    <button
                      onClick={() => deleteTask(task.id)}
                      title="Delete Task"
                    >
                      ðŸ—‘ï¸ Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  </section>
)}

{/* TEAM MEMBERS PAGE */}
{activeSection === "Team Members" && (
  <section className="projects projects-page team-members-page">
    <div className="section-heading">
      <div>
        <h2>Meet Your Team ðŸ‘¥</h2>
        <p className="task-subtitle">
          Your people. Your projects. One powerful team.
        </p>
      </div>

      <button
        className="create-btn"
        onClick={() => setShowMemberModal(true)}
      >
        + Add Member
      </button>
    </div>

    <div className="team-member-grid">
      {teamMembers.length === 0 ? (
        <p className="empty-tasks">No team members added yet.</p>
      ) : (
        teamMembers.map((member) => {
          const assignedTasks = tasks.filter(
            (task) => String(task.assignedTo) === String(member.id)
          );

          const completedTasks = assignedTasks.filter(
            (task) => task.status === "Completed"
          );

          return (
            <div className="team-member-card" key={member.id}>
              <div className="member-avatar">
                {member.name.charAt(0).toUpperCase()}
              </div>

              <h3>{member.name}</h3>

              <span className="member-role">
                {member.role}
              </span>

              <p className="member-email">{member.email}</p>

              <div className="member-stat-row">
                <div className="member-stat">
                  <strong>{assignedTasks.length}</strong>
                  <span>Assigned Tasks</span>
                </div>

                <div className="member-stat completed">
                  <strong>{completedTasks.length}</strong>
                  <span>Completed</span>
                </div>
              </div>

              <button
                className="remove-member-btn"
                onClick={() => {
                  if (window.confirm(`Remove ${member.name} from the team?`)) {
                    setTeamMembers((previous) =>
                      previous.filter((m) => m.id !== member.id)
                    );
                  }
                }}
              >
                Remove Member
              </button>
            </div>
          );
        })
      )}
    </div>
  </section>
)}
{/* MESSAGES PAGE */}
{activeSection === "Messages" && (
  <MessagesView
  authToken={authToken}
  authUser={authUser}
/>
)}
{/* NOTIFICATIONS PAGE */}
{activeSection === "Notifications" && (
  <section className="projects projects-page notifications-page">
    <div className="section-heading">
      <div>
        <h2>Notifications ðŸ””</h2>
        <p className="task-subtitle">
          Stay updated with your team's latest activity.
        </p>
      </div>
    </div>

    <div className="notification-list">
      {tasks.length === 0 && projects.length === 0 ? (
        <div className="notification-empty">
          <span>âœ¨</span>
          <h3>You're all caught up!</h3>
          <p>New project and task activity will appear here.</p>
        </div>
      ) : (
        <>
          {tasks.slice().reverse().map((task) => (
            <div className="notification-card" key={task.id}>
              <div className="notification-icon task-notification">
                âœ“
              </div>
              <div className="notification-content">
                <h3>Task: {task.name}</h3>
                <p>
                  {task.status === "Completed"
                    ? "This task has been completed."
                    : `Task status: ${task.status}`}
                </p>
                <span>{task.priority} Priority</span>
              </div>
            </div>
          ))}

          {projects.slice().reverse().map((project, index) => (
            <div className="notification-card" key={project.id || project.name || index}>
              <div className="notification-icon project-notification">
                ðŸ“
              </div>
              <div className="notification-content">
                <h3>Project: {project.name}</h3>
                <p>Your project is available in TeamFlow.</p>
                <span>Project Update</span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  </section>
)}
{/* SETTINGS PAGE */}
<div className="settings-card">
  <h3>Appearance</h3>
  <p>Choose how TeamFlow looks.</p>

  <div className="settings-theme-row">
    <div>
      <strong>{theme === "dark" ? "Dark Mode" : "Light Mode"}</strong>
      <p>Switch between dark and light themes.</p>
    </div>

    <button
      className="theme-toggle-btn"
      onClick={() =>
        setTheme(theme === "dark" ? "light" : "dark")
      }
    >
      {theme === "dark" ? "â˜€ï¸ Light Mode" : "ðŸŒ™ Dark Mode"}
    </button>
  </div>
</div>
{activeSection === "Settings" && (
  <section className="projects projects-page settings-page">
    <div className="section-heading">
      <div>
        <h2>Settings âš™ï¸</h2>
        <p className="task-subtitle">
          Manage your TeamFlow profile and preferences.
        </p>
      </div>
    </div>

    <div className="settings-grid">

      <div className="settings-card">
        <div className="settings-card-icon">ðŸ‘¤</div>
        <h3>Profile Information</h3>
        <p>Manage your workspace profile.</p>

        <div className="settings-info">
          <span>Name</span>
          <strong>Vijayashree</strong>
        </div>

        <div className="settings-info">
          <span>Role</span>
          <strong>Administrator</strong>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-card-icon">ðŸ“Š</div>
        <h3>Workspace Overview</h3>
        <p>Your current TeamFlow workspace statistics.</p>

        <div className="settings-info">
          <span>Total Projects</span>
          <strong>{projects.length}</strong>
        </div>

        <div className="settings-info">
          <span>Total Tasks</span>
          <strong>{tasks.length}</strong>
        </div>

        <div className="settings-info">
          <span>Team Members</span>
          <strong>{teamMembers.length}</strong>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-card-icon">ðŸ’¾</div>
        <h3>Data & Storage</h3>
        <p>Your project information is saved in this browser.</p>

        <div className="storage-status">
          <span className="storage-dot"></span>
          Local Storage Active
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-card-icon">ðŸš€</div>
        <h3>About TeamFlow</h3>
        <p>
          A modern workspace to manage projects, organize tasks,
          and collaborate with your team.
        </p>

        <span className="version-label">TeamFlow â€¢ Version 1.0</span>
      </div>

    </div>
  </section>
)}
      </main>

      {/* =====================================
          ADD TEAM MEMBER MODAL
      ===================================== */}

      {showMemberModal && (
        <div
          className="modal-overlay"
          onClick={closeMemberModal}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>Add Team Member</h2>
                <p>Add someone to your workspace.</p>
              </div>

              <button
                className="close-btn"
                onClick={closeMemberModal}
              >
                Ã—
              </button>
            </div>

            <form onSubmit={addTeamMember}>
              <label>Member Name</label>

              <input
                type="text"
                placeholder="Enter member name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
              />

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter email address"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
              />

              <label>Role</label>

              <select
                className="modal-select"
                value={memberRole}
                onChange={(e) => setMemberRole(e.target.value)}
              >
                <option value="Administrator">Administrator</option>
                <option value="Developer">Developer</option>
                <option value="UI/UX Designer">UI/UX Designer</option>
                <option value="Project Manager">Project Manager</option>
                <option value="Tester">Tester</option>
              </select>

              <div className="modal-buttons">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeMemberModal}
                >
                  Cancel
                </button>

                <button type="submit" className="create-btn">
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          CREATE / EDIT PROJECT MODAL
      ===================================== */}

      {showModal && (
        <div
          className="modal-overlay"
          onClick={resetProjectForm}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>
                  {editingProjectName !== null
                    ? "Edit Project"
                    : "Create New Project"}
                </h2>

                <p>
                  {editingProjectName !== null
                    ? "Update your project details."
                    : "Add a new project to your workspace."}
                </p>
              </div>

              <button
                className="close-btn"
                onClick={resetProjectForm}
              >
                Ã—
              </button>
            </div>

            <form onSubmit={saveProject}>
              <label>Project Name</label>

              <input
                type="text"
                placeholder="Enter project name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />

              <label>Project Description</label>

              <textarea
                placeholder="Describe your project..."
                value={projectDescription}
                onChange={(e) =>
                  setProjectDescription(e.target.value)
                }
              />

              <div className="modal-buttons">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetProjectForm}
                >
                  Cancel
                </button>

                <button type="submit" className="create-btn">
                  {editingProjectName !== null
                    ? "Save Changes"
                    : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          CREATE / EDIT TASK MODAL
      ===================================== */}

      {showTaskModal && (
        <div
          className="modal-overlay"
          onClick={resetTaskForm}
        >
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>
                  {editingTaskId !== null
                    ? "Edit Task"
                    : "Create New Task"}
                </h2>

                <p>
                  {editingTaskId !== null
                    ? "Update your task details."
                    : "Add a task to one of your projects."}
                </p>
              </div>

              <button
                className="close-btn"
                onClick={resetTaskForm}
              >
                Ã—
              </button>
            </div>

            <form onSubmit={saveTask}>
              <label>Task Name</label>

              <input
                type="text"
                placeholder="Enter task name"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
              />

              <label>Task Description</label>

              <textarea
                placeholder="Describe the task..."
                value={taskDescription}
                onChange={(e) =>
                  setTaskDescription(e.target.value)
                }
              />

              <label>Assign to Project</label>

              <select
                className="modal-select"
                value={taskProject}
                onChange={(e) => setTaskProject(e.target.value)}
              >
                <option value="">Select a project</option>

                {projects.map((project) => (
                  <option key={project.name} value={project.name}>
                    {project.name}
                  </option>
                ))}
              </select>

              <label>Assign to Team Member</label>

              <select
                className="modal-select"
                value={taskAssignee}
                onChange={(e) => setTaskAssignee(e.target.value)}
              >
                <option value="">Unassigned</option>

                {teamMembers.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} - {member.role}
                  </option>
                ))}
              </select>

              <label>Priority</label>

              <select
                className="modal-select"
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value)}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <label>Status</label>

              <select
                className="modal-select"
                value={taskStatus}
                onChange={(e) => setTaskStatus(e.target.value)}
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <label>Task Due Date</label>

              <input
                type="date"
                className="modal-date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
              />

              <div className="modal-buttons">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetTaskForm}
                >
                  Cancel
                </button>

                <button type="submit" className="create-btn">
                  {editingTaskId !== null
                    ? "Save Changes"
                    : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

