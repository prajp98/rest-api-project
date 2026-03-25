package com.example.restapi.service;

import com.example.restapi.dto.TaskRequest;
import com.example.restapi.dto.TaskResponse;
import com.example.restapi.entity.Task;
import com.example.restapi.entity.User;
import com.example.restapi.exception.ResourceNotFoundException;
import com.example.restapi.repository.TaskRepository;
import com.example.restapi.repository.UserRepository;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<TaskResponse> getMyTasks(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return taskRepository.findByOwnerOrderByCreatedAtDesc(user).stream().map(this::toResponse).toList();
    }

    public List<TaskResponse> getAllTasksForAdmin() {
        return taskRepository.findAll().stream().map(this::toResponse).toList();
    }

    public TaskResponse getById(Long id, Authentication auth) {
        Task task = findTask(id);
        ensureAccess(task, auth);
        return toResponse(task);
    }

    @Transactional
    public TaskResponse create(TaskRequest request, String email) {
        User owner = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Task task = new Task();
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() == null ? "" : request.getDescription().trim());
        task.setCompleted(Boolean.TRUE.equals(request.getCompleted()));
        task.setOwner(owner);
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse update(Long id, TaskRequest request, Authentication auth) {
        Task task = findTask(id);
        ensureAccess(task, auth);

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() == null ? "" : request.getDescription().trim());
        if (request.getCompleted() != null) {
            task.setCompleted(request.getCompleted());
        }
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void delete(Long id, Authentication auth) {
        Task task = findTask(id);
        ensureAccess(task, auth);
        taskRepository.delete(task);
    }

    private Task findTask(Long id) {
        return taskRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Task not found."));
    }

    private void ensureAccess(Task task, Authentication auth) {
        boolean isAdmin = auth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
        boolean isOwner = task.getOwner().getEmail().equalsIgnoreCase(auth.getName());
        if (!isAdmin && !isOwner) {
            throw new org.springframework.security.access.AccessDeniedException("Not allowed");
        }
    }

    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.isCompleted(),
                task.getOwner().getId(),
                task.getOwner().getEmail(),
                task.getOwner().getFirstName() + " " + task.getOwner().getLastName(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
