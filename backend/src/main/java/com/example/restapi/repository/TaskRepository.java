package com.example.restapi.repository;

import com.example.restapi.entity.Task;
import com.example.restapi.entity.User;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByOwnerOrderByCreatedAtDesc(User owner);
}
