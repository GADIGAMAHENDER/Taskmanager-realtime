import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [id, setId] = useState("");

  // Real-time WebSocket connection
  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws");
    ws.onmessage = (event) => setTasks(JSON.parse(event.data));
    return () => ws.close();
  }, []);

  // Add Task
  const addTask = async () => {
    if (!id || !title) return alert("Please enter ID and title!");
    await fetch("http://127.0.0.1:8000/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: parseInt(id), title, completed: false }),
    });
    setId("");
    setTitle("");
  };

  // Delete Task
  const deleteTask = async (taskId) => {
    await fetch(`http://127.0.0.1:8000/tasks/${taskId}`, { method: "DELETE" });
  };

  // Toggle Completed
  const toggleTask = async (taskId) => {
    await fetch(`http://127.0.0.1:8000/tasks/${taskId}`, { method: "PUT" });
  };

  return (
    <div className="container">
      <h2>Real-Time Task Manager</h2>

      <input
        type="number"
        placeholder="ID"
        value={id}
        onChange={(e) => setId(e.target.value)}
      />
      <input
        type="text"
        placeholder="Task Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button className="add-btn" onClick={addTask}>
        Add Task
      </button>

      <div className="progress">
        Completed: {tasks.filter((t) => t.completed).length} / {tasks.length}
      </div>

      <ul>
        {tasks.map((task) => (
          <li key={task.id} className={task.completed ? "completed" : ""}>
            {task.id} - {task.title}
            <div className="task-buttons">
              <button
                className="done-btn"
                onClick={() => toggleTask(task.id)}
              >
                {task.completed ? "Undo" : "Done"}
              </button>
              <button
                className="delete-btn"
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
