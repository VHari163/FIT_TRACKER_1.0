package com.fittrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public class WorkoutPlanRequest {
    @NotNull
    private Long memberId;
    @NotNull
    private Long trainerId;
    @NotBlank
    private String workoutName;
    private String goal;
    private LocalDate workoutDate;
    private String instructions;
    private List<ExerciseDto> exercises;

    public static class ExerciseDto {
        private String exerciseName;
        private Integer sets;
        private Integer repetitions;
        private String restTime;

        public String getExerciseName() { return exerciseName; }
        public void setExerciseName(String exerciseName) { this.exerciseName = exerciseName; }
        public Integer getSets() { return sets; }
        public void setSets(Integer sets) { this.sets = sets; }
        public Integer getRepetitions() { return repetitions; }
        public void setRepetitions(Integer repetitions) { this.repetitions = repetitions; }
        public String getRestTime() { return restTime; }
        public void setRestTime(String restTime) { this.restTime = restTime; }
    }

    public Long getMemberId() { return memberId; }
    public void setMemberId(Long memberId) { this.memberId = memberId; }
    public Long getTrainerId() { return trainerId; }
    public void setTrainerId(Long trainerId) { this.trainerId = trainerId; }
    public String getWorkoutName() { return workoutName; }
    public void setWorkoutName(String workoutName) { this.workoutName = workoutName; }
    public String getGoal() { return goal; }
    public void setGoal(String goal) { this.goal = goal; }
    public LocalDate getWorkoutDate() { return workoutDate; }
    public void setWorkoutDate(LocalDate workoutDate) { this.workoutDate = workoutDate; }
    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }
    public List<ExerciseDto> getExercises() { return exercises; }
    public void setExercises(List<ExerciseDto> exercises) { this.exercises = exercises; }
}
