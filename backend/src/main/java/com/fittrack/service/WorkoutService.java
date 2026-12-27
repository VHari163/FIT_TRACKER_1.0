package com.fittrack.service;

import com.fittrack.dto.WorkoutPlanRequest;
import com.fittrack.entity.Member;
import com.fittrack.entity.Trainer;
import com.fittrack.entity.WorkoutExercise;
import com.fittrack.entity.WorkoutPlan;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.TrainerRepository;
import com.fittrack.repository.WorkoutExerciseRepository;
import com.fittrack.repository.WorkoutPlanRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class WorkoutService {

    private final WorkoutPlanRepository workoutPlanRepository;
    private final WorkoutExerciseRepository exerciseRepository;
    private final MemberRepository memberRepository;
    private final TrainerRepository trainerRepository;

    public WorkoutService(
            WorkoutPlanRepository workoutPlanRepository,
            WorkoutExerciseRepository exerciseRepository,
            MemberRepository memberRepository,
            TrainerRepository trainerRepository) {
        this.workoutPlanRepository = workoutPlanRepository;
        this.exerciseRepository = exerciseRepository;
        this.memberRepository = memberRepository;
        this.trainerRepository = trainerRepository;
    }

    public WorkoutPlan createWorkoutPlan(WorkoutPlanRequest req) {
        Member member = memberRepository.findById(req.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        Trainer trainer = trainerRepository.findById(req.getTrainerId())
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));

        WorkoutPlan plan = new WorkoutPlan();
        plan.setMember(member);
        plan.setTrainer(trainer);
        plan.setWorkoutName(req.getWorkoutName());
        plan.setGoal(req.getGoal() != null && !req.getGoal().isBlank() ? req.getGoal() : "Strength");
        plan.setWorkoutDate(req.getWorkoutDate() != null ? req.getWorkoutDate() : LocalDate.now());
        plan.setInstructions(req.getInstructions());

        if (req.getExercises() != null) {
            for (WorkoutPlanRequest.ExerciseDto exDto : req.getExercises()) {
                WorkoutExercise ex = new WorkoutExercise();
                ex.setWorkoutPlan(plan);
                ex.setExerciseName(exDto.getExerciseName());
                ex.setSets(exDto.getSets());
                ex.setRepetitions(exDto.getRepetitions());
                ex.setRestTime(exDto.getRestTime());
                ex.setCompleted(false);
                plan.getExercises().add(ex);
            }
        }
        return workoutPlanRepository.save(plan);
    }

    public List<WorkoutPlan> getAllWorkouts() {
        return workoutPlanRepository.findAll();
    }

    public List<WorkoutPlan> getMemberWorkouts(Long memberId) {
        return workoutPlanRepository.findByMemberId(memberId);
    }

    public WorkoutExercise toggleExerciseCompletion(Long exerciseId) {
        WorkoutExercise ex = exerciseRepository.findById(exerciseId)
                .orElseThrow(() -> new ResourceNotFoundException("Workout task not found"));
        ex.setCompleted(!Boolean.TRUE.equals(ex.getCompleted()));
        return exerciseRepository.save(ex);
    }

    public void deleteWorkoutPlan(Long id) {
        workoutPlanRepository.deleteById(id);
    }
}
