import { useState, useEffect } from 'react'

type Task = {
  id: number
  title: string
  completed: boolean
  createdAt: string
}

type Stats = {
  totalTasks: number
  completedTasks: number
  completionRate: number
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (response.ok) {
        const data = await response.json()
        setTasks(data)
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  useEffect(() => {
    fetchTasks()
    fetchStats()
  }, [])

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return

    setLoading(true)
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: newTaskTitle }),
      })

      if (response.ok) {
        setNewTaskTitle('')
        await fetchTasks()
        await fetchStats()
      }
    } catch (error) {
      console.error('Failed to create task:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleTask = async (id: number) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
      })

      if (response.ok) {
        await fetchTasks()
        await fetchStats()
      }
    } catch (error) {
      console.error('Failed to toggle task:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ marginBottom: '30px', color: '#333' }}>PolyTask</h1>

      {/* Create Task Section */}
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleCreateTask()
              }
            }}
            placeholder="Enter task title..."
            style={{
              flex: 1,
              padding: '10px',
              fontSize: '16px',
              border: '1px solid #ddd',
              borderRadius: '4px',
            }}
            disabled={loading}
          />
          <button
            onClick={handleCreateTask}
            disabled={loading || !newTaskTitle.trim()}
            style={{
              padding: '10px 20px',
              fontSize: '16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading || !newTaskTitle.trim() ? 'not-allowed' : 'pointer',
              opacity: loading || !newTaskTitle.trim() ? 0.6 : 1,
            }}
          >
            Add Task
          </button>
        </div>
      </div>

      {/* Stats Card */}
      {stats && (
        <div
          style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '8px',
            marginBottom: '30px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          <h2 style={{ marginBottom: '15px', color: '#333' }}>Stats</h2>
          <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
            <div>
              <strong>Total Tasks:</strong> {stats.totalTasks}
            </div>
            <div>
              <strong>Completed Tasks:</strong> {stats.completedTasks}
            </div>
            <div>
              <strong>Completion Rate:</strong>{' '}
              {(stats.completionRate * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      )}

      {/* Tasks List */}
      <div>
        <h2 style={{ marginBottom: '15px', color: '#333' }}>Tasks</h2>
        {tasks.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            No tasks yet. Create one above!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tasks.map((task) => (
              <div
                key={task.id}
                style={{
                  backgroundColor: 'white',
                  padding: '15px',
                  borderRadius: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      textDecoration: task.completed ? 'line-through' : 'none',
                      color: task.completed ? '#999' : '#333',
                      fontSize: '16px',
                    }}
                  >
                    {task.title}
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: '#999',
                      marginTop: '5px',
                    }}
                  >
                    Created: {new Date(task.createdAt).toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => handleToggleTask(task.id)}
                  disabled={loading}
                  style={{
                    padding: '8px 16px',
                    fontSize: '14px',
                    backgroundColor: task.completed ? '#28a745' : '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1,
                  }}
                >
                  {task.completed ? 'Completed' : 'Mark Complete'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App

