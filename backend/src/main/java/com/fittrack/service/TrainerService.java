package com.fittrack.service;

import com.fittrack.dto.TrainerAssignmentRequest;
import com.fittrack.entity.Member;
import com.fittrack.entity.Trainer;
import com.fittrack.entity.TrainerAssignment;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.TrainerAssignmentRepository;
import com.fittrack.repository.TrainerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TrainerService {

    private final TrainerRepository trainerRepository;
    private final MemberRepository memberRepository;
    private final TrainerAssignmentRepository assignmentRepository;

    public TrainerService(
            TrainerRepository trainerRepository,
            MemberRepository memberRepository,
            TrainerAssignmentRepository assignmentRepository) {
        this.trainerRepository = trainerRepository;
        this.memberRepository = memberRepository;
        this.assignmentRepository = assignmentRepository;
    }

    public Trainer addTrainer(Trainer trainer) {
        trainerRepository.findByEmail(trainer.getEmail()).ifPresent(existing -> {
            throw new BusinessRuleException("Trainer email already exists: " + trainer.getEmail());
        });
        return trainerRepository.save(trainer);
    }

    public List<Trainer> getAllTrainers() {
        return trainerRepository.findAll();
    }

    public Trainer getTrainerById(Long id) {
        return trainerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found with ID: " + id));
    }

    public Trainer updateTrainer(Long id, Trainer updated) {
        Trainer existing = getTrainerById(id);
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setSpecialization(updated.getSpecialization());
        existing.setExperience(updated.getExperience());
        existing.setSalary(updated.getSalary());
        existing.setAvailability(updated.getAvailability());
        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }
        return trainerRepository.save(existing);
    }

    public Trainer deactivateTrainer(Long id) {
        Trainer existing = getTrainerById(id);
        existing.setStatus("INACTIVE");
        return trainerRepository.save(existing);
    }

    @Transactional
    public TrainerAssignment assignTrainer(TrainerAssignmentRequest req) {
        Member member = memberRepository.findById(req.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        Trainer trainer = getTrainerById(req.getTrainerId());

        if (!"ACTIVE".equalsIgnoreCase(trainer.getStatus())) {
            throw new BusinessRuleException("Only active trainers can be assigned");
        }
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new BusinessRuleException("End date cannot be before start date");
        }

        // Complete any existing active primary trainer assignment for this member
        List<TrainerAssignment> activeList = assignmentRepository.findByMemberIdAndStatus(member.getId(), "ACTIVE");
        activeList.forEach(a -> a.setStatus("COMPLETED"));
        assignmentRepository.saveAll(activeList);

        TrainerAssignment assignment = new TrainerAssignment();
        assignment.setMember(member);
        assignment.setTrainer(trainer);
        assignment.setStartDate(req.getStartDate());
        assignment.setEndDate(req.getEndDate());
        assignment.setStatus("ACTIVE");
        return assignmentRepository.save(assignment);
    }

    public List<TrainerAssignment> getAssignmentsByTrainer(Long trainerId) {
        return assignmentRepository.findByTrainerId(trainerId);
    }
}
