package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"sync"
	"time"

	"github.com/gorilla/mux"
)

type Task struct {
	ID        int       `json:"id"`
	Title     string    `json:"title"`
	Completed bool      `json:"completed"`
	CreatedAt time.Time `json:"createdAt"`
}

type StatsRequest struct {
	Tasks []Task `json:"tasks"`
}

type StatsResponse struct {
	TotalTasks     int     `json:"totalTasks"`
	CompletedTasks int     `json:"completedTasks"`
	CompletionRate float64 `json:"completionRate"`
}

type TaskStore struct {
	mu    sync.RWMutex
	tasks []Task
	nextID int
}

func NewTaskStore() *TaskStore {
	return &TaskStore{
		tasks:  make([]Task, 0),
		nextID: 1,
	}
}

func (ts *TaskStore) GetAll() []Task {
	ts.mu.RLock()
	defer ts.mu.RUnlock()
	return ts.tasks
}

func (ts *TaskStore) Create(title string) Task {
	ts.mu.Lock()
	defer ts.mu.Unlock()
	
	task := Task{
		ID:        ts.nextID,
		Title:     title,
		Completed: false,
		CreatedAt: time.Now(),
	}
	ts.tasks = append(ts.tasks, task)
	ts.nextID++
	return task
}

func (ts *TaskStore) Toggle(id int) bool {
	ts.mu.Lock()
	defer ts.mu.Unlock()
	
	for i := range ts.tasks {
		if ts.tasks[i].ID == id {
			ts.tasks[i].Completed = !ts.tasks[i].Completed
			return true
		}
	}
	return false
}

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:5173")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		
		next.ServeHTTP(w, r)
	})
}

func getAnalyticsURL() string {
	url := os.Getenv("ANALYTICS_URL")
	if url == "" {
		return "http://localhost:8081/analytics"
	}
	return url
}

func callAnalyticsService(tasks []Task) (*StatsResponse, error) {
	analyticsURL := getAnalyticsURL()
	
	reqBody := StatsRequest{Tasks: tasks}
	jsonData, err := json.Marshal(reqBody)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request: %w", err)
	}
	
	resp, err := http.Post(analyticsURL, "application/json", 
		bytes.NewBuffer(jsonData))
	if err != nil {
		return nil, fmt.Errorf("failed to call analytics service: %w", err)
	}
	defer resp.Body.Close()
	
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("analytics service returned status %d", resp.StatusCode)
	}
	
	var stats StatsResponse
	if err := json.NewDecoder(resp.Body).Decode(&stats); err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}
	
	return &stats, nil
}

func main() {
	store := NewTaskStore()
	
	r := mux.NewRouter()
	r.Use(corsMiddleware)
	api := r.PathPrefix("/api").Subrouter()
	
	// GET /api/tasks
	api.HandleFunc("/tasks", func(w http.ResponseWriter, r *http.Request) {
		tasks := store.GetAll()
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(tasks)
	}).Methods("GET")
	
	// POST /api/tasks
	api.HandleFunc("/tasks", func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			Title string `json:"title"`
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}
		
		if req.Title == "" {
			http.Error(w, "Title is required", http.StatusBadRequest)
			return
		}
		
		task := store.Create(req.Title)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusCreated)
		json.NewEncoder(w).Encode(task)
	}).Methods("POST")
	
	// PUT /api/tasks/{id}
	api.HandleFunc("/tasks/{id}", func(w http.ResponseWriter, r *http.Request) {
		vars := mux.Vars(r)
		id, err := strconv.Atoi(vars["id"])
		if err != nil {
			http.Error(w, "Invalid task ID", http.StatusBadRequest)
			return
		}
		
		if !store.Toggle(id) {
			http.Error(w, "Task not found", http.StatusNotFound)
			return
		}
		
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	}).Methods("PUT")
	
	// GET /api/stats
	api.HandleFunc("/stats", func(w http.ResponseWriter, r *http.Request) {
		tasks := store.GetAll()
		stats, err := callAnalyticsService(tasks)
		if err != nil {
			http.Error(w, fmt.Sprintf("Failed to get stats: %v", err), http.StatusInternalServerError)
			return
		}
		
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(stats)
	}).Methods("GET")
	
	port := ":8080"
	log.Printf("Starting Go backend server on port %s", port)
	log.Fatal(http.ListenAndServe(port, r))
}

