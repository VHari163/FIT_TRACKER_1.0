package com.fittrack.repository;

import com.fittrack.entity.WorkoutPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkoutPlanRepository extends JpaRepository<WorkoutPlan, Long> {
    List<WorkoutPlan> findByMemberId(Long memberId);
    List<WorkoutPlan> findByTrainerId(Long trainerId);
}
