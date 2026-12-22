package com.fittrack.controller;

import com.fittrack.dto.TrainerAssignmentRequest;
import com.fittrack.entity.Trainer;
import com.fittrack.entity.TrainerAssignment;
import com.fittrack.service.TrainerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trainers")
@CrossOrigin(origins = "*")
public class TrainerController {

    private final TrainerService trainerService;

    public TrainerController(TrainerService trainerService) {
        this.trainerService = trainerService;
    }

    @PostMapping
    public ResponseEntity<Trainer> addTrainer(@Valid @RequestBody Trainer trainer) {
        return ResponseEntity.status(HttpStatus.CREATED).body(trainerService.addTrainer(trainer));
    }

    @GetMapping
    public ResponseEntity<List<Trainer>> getAllTrainers() {
        return ResponseEntity.ok(trainerService.getAllTrainers());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Trainer> updateTrainer(@PathVariable Long id, @Valid @RequestBody Trainer trainer) {
        return ResponseEntity.ok(trainerService.updateTrainer(id, trainer));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Trainer> deactivateTrainer(@PathVariable Long id) {
        return ResponseEntity.ok(trainerService.deactivateTrainer(id));
    }

    @PostMapping("/assign")
    public ResponseEntity<TrainerAssignment> assignTrainer(@Valid @RequestBody TrainerAssignmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(trainerService.assignTrainer(req));
    }

    @GetMapping("/{id}/assignments")
    public ResponseEntity<List<TrainerAssignment>> getTrainerAssignments(@PathVariable Long id) {
        return ResponseEntity.ok(trainerService.getAssignmentsByTrainer(id));
    }

    @GetMapping("/assignments")
    public ResponseEntity<List<TrainerAssignment>> getAllAssignments() {
        return ResponseEntity.ok(trainerService.getAllAssignments());
    }

    @GetMapping("/assignments/member/{memberId}")
    public ResponseEntity<List<TrainerAssignment>> getMemberAssignments(@PathVariable Long memberId) {
        return ResponseEntity.ok(trainerService.getAssignmentsByMember(memberId));
    }
}
