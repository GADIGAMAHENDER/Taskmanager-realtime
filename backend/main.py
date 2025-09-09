from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI()

# Allow frontend (React) to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Task model
class Task(BaseModel):
    id: int
    title: str
    completed: bool = False

# In-memory store
tasks: List[Task] = []

# WebSocket connections
clients: List[WebSocket] = []

async def broadcast():
    """Send latest tasks to all connected clients"""
    for client in clients:
        await client.send_json([task.dict() for task in tasks])

@app.get("/tasks")
def get_tasks():
    return tasks

@app.post("/tasks")
async def add_task(task: Task):
    tasks.append(task)
    await broadcast()
    return task

@app.delete("/tasks/{task_id}")
async def delete_task(task_id: int):
    global tasks
    tasks = [t for t in tasks if t.id != task_id]
    await broadcast()
    return {"message": "Task deleted"}

@app.put("/tasks/{task_id}")
async def toggle_task(task_id: int):
    for t in tasks:
        if t.id == task_id:
            t.completed = not t.completed
    await broadcast()
    return {"message": "Task toggled"}

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await ws.accept()
    clients.append(ws)
    try:
        await ws.send_json([task.dict() for task in tasks])  # Send current state
        while True:
            await ws.receive_text()  # Keep alive (not used)
    except WebSocketDisconnect:
        clients.remove(ws)
