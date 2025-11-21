package com.example.analytics;

import org.springframework.web.bind.annotation.*;

@RestController
public class AnalyticsController {
    
    @PostMapping("/analytics")
    public StatsResponse computeStats(@RequestBody StatsRequest request) {
        var tasks = request.getTasks();
        
        int totalTasks = tasks != null ? tasks.size() : 0;
        int completedTasks = 0;
        
        if (tasks != null) {
            for (Task task : tasks) {
                if (task.isCompleted()) {
                    completedTasks++;
                }
            }
        }
        
        double completionRate = 0.0;
        if (totalTasks > 0) {
            completionRate = (double) completedTasks / totalTasks;
        }
        
        return new StatsResponse(totalTasks, completedTasks, completionRate);
    }
}

