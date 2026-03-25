package com.example.restapi.controller;

import com.example.restapi.dto.ApiResponse;
import com.example.restapi.dto.TaskRequest;
import com.example.restapi.dto.TaskResponse;
import com.example.restapi.service.TaskService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<List<TaskResponse>> myTasks(Authentication authentication) {
        return ResponseEntity.ok(taskService.getMyTasks(authentication.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getById(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(taskService.getById(id, authentication));
    }

    @PostMapping
    public ResponseEntity<TaskResponse> create(@Valid @RequestBody TaskRequest request, Authentication authentication) {
        return ResponseEntity.status(201).body(taskService.create(request, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> update(@PathVariable Long id, @Valid @RequestBody TaskRequest request,
                                               Authentication authentication) {
        return ResponseEntity.ok(taskService.update(id, request, authentication));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> delete(@PathVariable Long id, Authentication authentication) {
        taskService.delete(id, authentication);
        return ResponseEntity.ok(new ApiResponse(true, "Task deleted successfully."));
    }

    @GetMapping("/admin/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TaskResponse>> allTasks() {
        return ResponseEntity.ok(taskService.getAllTasksForAdmin());
    }
}
