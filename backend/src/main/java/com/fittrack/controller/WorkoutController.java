package com.fittrack.controller;

import com.fittrack.dto.WorkoutPlanRequest;
import com.fittrack.entity.WorkoutPlan;
import com.fittrack.service.WorkoutService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workouts")
@CrossOrigin(origins = "*")
public class WorkoutController {

    private final WorkoutService workoutService;

    public WorkoutController(WorkoutService workoutService) {
        this.workoutService = workoutService;
    }

    @PostMapping
    public ResponseEntity<WorkoutPlan> createWorkout(@Valid @RequestBody WorkoutPlanRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(workoutService.createWorkoutPlan(req));
    }

    @GetMapping
    public ResponseEntity<List<WorkoutPlan>> getAllWorkouts() {
        return ResponseEntity.ok(workoutService.getAllWorkouts());
    }

    @GetMapping("/member/{id}")
    public ResponseEntity<List<WorkoutPlan>> getMemberWorkouts(@PathVariable Long id) {
        return ResponseEntity.ok(workoutService.getMemberWorkouts(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWorkout(@PathVariable Long id) {
        workoutService.deleteWorkoutPlan(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/exercises/{exerciseId}/toggle")
    public ResponseEntity<?> toggleExercise(@PathVariable Long exerciseId) {
        return ResponseEntity.ok(workoutService.toggleExerciseCompletion(exerciseId));
    }
}
