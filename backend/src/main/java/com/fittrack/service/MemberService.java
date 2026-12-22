package com.fittrack.service;

import com.fittrack.entity.Member;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MemberService {

    private final MemberRepository memberRepository;

    public MemberService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    public Member addMember(Member member) {
        memberRepository.findByEmail(member.getEmail()).ifPresent(existing -> {
            throw new BusinessRuleException("Email already registered: " + member.getEmail());
        });
        return memberRepository.save(member);
    }

    public List<Member> getAllMembers() {
        return memberRepository.findAll();
    }

    public Member getMemberById(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));
    }

    public Member updateMember(Long id, Member updated) {
        Member existing = getMemberById(id);
        memberRepository.findByEmail(updated.getEmail()).ifPresent(other -> {
            if (!other.getId().equals(id)) {
                throw new BusinessRuleException("Email already used by another member");
            }
        });
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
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
        return memberRepository.save(existing);
    }

    public Member deactivateMember(Long id) {
        Member existing = getMemberById(id);
        existing.setStatus("INACTIVE");
        return memberRepository.save(existing);
    }
}
