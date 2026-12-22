package com.fittrack.service;

import com.fittrack.entity.Member;
import com.fittrack.entity.User;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MemberService {

    private final MemberRepository memberRepository;
    private final UserRepository userRepository;

    public MemberService(MemberRepository memberRepository, UserRepository userRepository) {
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Member addMember(Member member) {
        String email = member.getEmail().trim().toLowerCase();
        member.setEmail(email);

        memberRepository.findByEmail(email).ifPresent(existing -> {
            throw new BusinessRuleException("Email already registered: " + email);
        });
        userRepository.findByEmail(email).ifPresent(existing -> {
            throw new BusinessRuleException("A user login already exists with email: " + email);
        });

        Member saved = memberRepository.save(member);

        User user = new User();
        user.setName(saved.getName());
        user.setEmail(email);
        user.setPassword((member.getPassword() != null && !member.getPassword().isBlank())
                ? member.getPassword()
                : "fittrack123");
        user.setRole(User.Role.MEMBER);
        user.setReferenceId(saved.getId());
        user.setStatus(saved.getStatus());
        userRepository.save(user);

        return saved;
    }

    public List<Member> getAllMembers() {
        return memberRepository.findAll();
    }

    public Member getMemberById(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));
    }

    @Transactional
    public Member updateMember(Long id, Member updated) {
        Member existing = getMemberById(id);
        String oldEmail = existing.getEmail();
        String newEmail = updated.getEmail().trim().toLowerCase();

        memberRepository.findByEmail(newEmail).ifPresent(other -> {
            if (!other.getId().equals(id)) {
                throw new BusinessRuleException("Email already used by another member");
            }
        });

        existing.setName(updated.getName());
        existing.setEmail(newEmail);
        existing.setPhone(updated.getPhone());
        existing.setGender(updated.getGender());
        existing.setDateOfBirth(updated.getDateOfBirth());
        existing.setAddress(updated.getAddress());
        existing.setHeight(updated.getHeight());
        existing.setWeight(updated.getWeight());
        existing.setEmergencyContact(updated.getEmergencyContact());
        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }
        Member saved = memberRepository.save(existing);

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
    public Member deactivateMember(Long id) {
        Member existing = getMemberById(id);
        existing.setStatus("INACTIVE");
        Member saved = memberRepository.save(existing);
        userRepository.findByEmail(existing.getEmail()).ifPresent(u -> {
            u.setStatus("INACTIVE");
            userRepository.save(u);
        });
        return saved;
    }
}
