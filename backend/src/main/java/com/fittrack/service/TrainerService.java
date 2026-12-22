package com.fittrack.service;

import com.fittrack.dto.TrainerAssignmentRequest;
import com.fittrack.entity.Member;
import com.fittrack.entity.Trainer;
import com.fittrack.entity.TrainerAssignment;
import com.fittrack.entity.User;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.TrainerAssignmentRepository;
import com.fittrack.repository.TrainerRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TrainerService {

    private final TrainerRepository trainerRepository;
    private final MemberRepository memberRepository;
    private final TrainerAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;

    public TrainerService(
            TrainerRepository trainerRepository,
            MemberRepository memberRepository,
            TrainerAssignmentRepository assignmentRepository,
            UserRepository userRepository) {
        this.trainerRepository = trainerRepository;
        this.memberRepository = memberRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Trainer addTrainer(Trainer trainer) {
        String email = trainer.getEmail().trim().toLowerCase();
        trainer.setEmail(email);

        trainerRepository.findByEmail(email).ifPresent(existing -> {
            throw new BusinessRuleException("Trainer email already exists: " + email);
        });
        userRepository.findByEmail(email).ifPresent(existing -> {
            throw new BusinessRuleException("A user login already exists with email: " + email);
        });

        Trainer saved = trainerRepository.save(trainer);

        User user = new User();
        user.setName(saved.getName());
        user.setEmail(email);
        user.setPassword((trainer.getPassword() != null && !trainer.getPassword().isBlank())
                ? trainer.getPassword()
                : "fittrack123");
        user.setRole(User.Role.TRAINER);
        user.setReferenceId(saved.getId());
        user.setStatus(saved.getStatus());
        userRepository.save(user);

        return saved;
    }

    public List<Trainer> getAllTrainers() {
        return trainerRepository.findAll();
    }

    public Trainer getTrainerById(Long id) {
        return trainerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Trainer not found with ID: " + id));
    }

    @Transactional
    public Trainer updateTrainer(Long id, Trainer updated) {
        Trainer existing = getTrainerById(id);
        String oldEmail = existing.getEmail();
        String newEmail = updated.getEmail().trim().toLowerCase();

        existing.setName(updated.getName());
        existing.setEmail(newEmail);
        existing.setPhone(updated.getPhone());
        existing.setSpecialization(updated.getSpecialization());
        existing.setExperience(updated.getExperience());
        existing.setSalary(updated.getSalary());
        existing.setAvailability(updated.getAvailability());
        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }
        Trainer saved = trainerRepository.save(existing);

        userRepository.findByEmail(oldEmail).ifPresent(u -> {
            u.setName(saved.getName());
            u.setEmail(newEmail);
            u.setStatus(saved.getStatus());
            if (updated.getPassword() != null && !updated.getPassword().isBlank()) {
                u.setPassword(updated.getPassword());
            }
            userRepository.save(u);
        });

        return saved;
    }

    @Transactional
    public Trainer deactivateTrainer(Long id) {
        Trainer existing = getTrainerById(id);
        existing.setStatus("INACTIVE");
        Trainer saved = trainerRepository.save(existing);
        userRepository.findByEmail(existing.getEmail()).ifPresent(u -> {
            u.setStatus("INACTIVE");
            userRepository.save(u);
        });
        return saved;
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

    public List<TrainerAssignment> getAllAssignments() {
        return assignmentRepository.findAll();
    }

    public List<TrainerAssignment> getAssignmentsByTrainer(Long trainerId) {
        return assignmentRepository.findByTrainerId(trainerId);
    }

    public List<TrainerAssignment> getAssignmentsByMember(Long memberId) {
        return assignmentRepository.findByMemberIdAndStatus(memberId, "ACTIVE");
    }
}
