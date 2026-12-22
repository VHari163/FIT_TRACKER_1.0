package com.fittrack.repository;

import com.fittrack.entity.TrainerAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrainerAssignmentRepository extends JpaRepository<TrainerAssignment, Long> {
    List<TrainerAssignment> findByTrainerId(Long trainerId);
    List<TrainerAssignment> findByMemberIdAndStatus(Long memberId, String status);
}
