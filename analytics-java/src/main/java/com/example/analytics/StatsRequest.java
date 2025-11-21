package com.example.analytics;

import java.util.List;

public class StatsRequest {
    private List<Task> tasks;
    
    public StatsRequest() {}
    
    public StatsRequest(List<Task> tasks) {
        this.tasks = tasks;
    }
    
    public List<Task> getTasks() {
        return tasks;
    }
    
    public void setTasks(List<Task> tasks) {
        this.tasks = tasks;
    }
}

