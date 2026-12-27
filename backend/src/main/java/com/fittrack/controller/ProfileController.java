package com.fittrack.controller;

import com.fittrack.dto.ProfileUpdateRequest;
import com.fittrack.entity.Member;
import com.fittrack.entity.Trainer;
import com.fittrack.entity.User;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.TrainerRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "*")
public class ProfileController {

    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final TrainerRepository trainerRepository;

    public ProfileController(
            UserRepository userRepository,
            MemberRepository memberRepository,
            TrainerRepository trainerRepository) {
        this.userRepository = userRepository;
        this.memberRepository = memberRepository;
        this.trainerRepository = trainerRepository;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getProfile(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Map<String, Object> res = new HashMap<>();
        res.put("user", user);

        if (user.getRole() == User.Role.MEMBER && user.getReferenceId() != null) {
            memberRepository.findById(user.getReferenceId()).ifPresent(m -> res.put("member", m));
        } else if (user.getRole() == User.Role.TRAINER && user.getReferenceId() != null) {
            trainerRepository.findById(user.getReferenceId()).ifPresent(t -> res.put("trainer", t));
        }
        return ResponseEntity.ok(res);
    }

    @PutMapping("/{userId}")
    @Transactional
    public ResponseEntity<Map<String, Object>> updateProfile(
            @PathVariable Long userId,
            @RequestBody ProfileUpdateRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (req.getName() != null && !req.getName().isBlank()) {
            user.setName(req.getName().trim());
        }
        if (req.getNewPassword() != null && !req.getNewPassword().isBlank()) {
            user.setPassword(req.getNewPassword());
        }
        if (req.getProfilePhoto() != null) {
            user.setProfilePhoto(req.getProfilePhoto());
        }
        userRepository.save(user);

        Map<String, Object> res = new HashMap<>();
        res.put("user", user);

        if (user.getRole() == User.Role.MEMBER && user.getReferenceId() != null) {
            Member member = memberRepository.findById(user.getReferenceId()).orElse(null);
            if (member != null) {
                if (req.getName() != null && !req.getName().isBlank()) member.setName(req.getName().trim());
                if (req.getPhone() != null && !req.getPhone().isBlank()) member.setPhone(req.getPhone().trim());
                if (req.getAddress() != null) member.setAddress(req.getAddress().trim());
                if (req.getHeight() != null) member.setHeight(req.getHeight());
                if (req.getWeight() != null) member.setWeight(req.getWeight());
                if (req.getEmergencyContact() != null) member.setEmergencyContact(req.getEmergencyContact().trim());
                res.put("member", memberRepository.save(member));
            }
        } else if (user.getRole() == User.Role.TRAINER && user.getReferenceId() != null) {
            Trainer trainer = trainerRepository.findById(user.getReferenceId()).orElse(null);
            if (trainer != null) {
                if (req.getName() != null && !req.getName().isBlank()) trainer.setName(req.getName().trim());
                if (req.getPhone() != null && !req.getPhone().isBlank()) trainer.setPhone(req.getPhone().trim());
                if (req.getAvailability() != null) trainer.setAvailability(req.getAvailability().trim());
                res.put("trainer", trainerRepository.save(trainer));
            }
        }

        return ResponseEntity.ok(res);
    }
}
