package com.fittrack.service;

import com.fittrack.dto.MembershipRequest;
import com.fittrack.entity.Member;
import com.fittrack.entity.Membership;
import com.fittrack.entity.MembershipPlan;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.MembershipPlanRepository;
import com.fittrack.repository.MembershipRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class MembershipService {

    private final MembershipRepository membershipRepository;
    private final MembershipPlanRepository planRepository;
    private final MemberRepository memberRepository;

    public MembershipService(
            MembershipRepository membershipRepository,
            MembershipPlanRepository planRepository,
            MemberRepository memberRepository) {
        this.membershipRepository = membershipRepository;
        this.planRepository = planRepository;
        this.memberRepository = memberRepository;
    }

    public List<MembershipPlan> getAllPlans() {
        return planRepository.findAll();
    }

    public MembershipPlan createPlan(MembershipPlan plan) {
        return planRepository.save(plan);
    }

    public MembershipPlan updatePlan(Long id, MembershipPlan updated) {
        MembershipPlan existing = planRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Plan not found"));
        existing.setName(updated.getName());
        existing.setDurationDays(updated.getDurationDays());
        existing.setPrice(updated.getPrice());
        existing.setDescription(updated.getDescription());
        return planRepository.save(existing);
    }

    public void deletePlan(Long id) {
        planRepository.deleteById(id);
    }

    public Membership createMembership(MembershipRequest req) {
        Member member = memberRepository.findById(req.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        MembershipPlan plan = planRepository.findById(req.getPlanId())
                .orElseThrow(() -> new ResourceNotFoundException("Membership plan not found"));

        LocalDate start = req.getStartDate() != null ? req.getStartDate() : LocalDate.now();
        LocalDate expiry = start.plusDays(plan.getDurationDays());

        // Preserve history while completing previous active subscription when upgrading/renewing
        List<Membership> existing = membershipRepository.findByMemberId(member.getId());
        existing.stream()
                .filter(m -> "ACTIVE".equalsIgnoreCase(m.getStatus()))
                .forEach(m -> m.setStatus("COMPLETED"));
        membershipRepository.saveAll(existing);

        Membership ms = new Membership();
        ms.setMember(member);
        ms.setPlan(plan);
        ms.setStartDate(start);
        ms.setExpiryDate(expiry);
        ms.setAmount(plan.getPrice());
        ms.setStatus(expiry.isBefore(LocalDate.now()) ? "EXPIRED" : "ACTIVE");
        return membershipRepository.save(ms);
    }

    public List<Membership> getAllMemberships() {
        return membershipRepository.findAll();
    }

    public List<Membership> getMembershipsByMember(Long memberId) {
        return membershipRepository.findByMemberId(memberId);
    }

    @Scheduled(cron = "0 0 0 * * *")
    @Transactional
    public void markExpiredMemberships() {
        List<Membership> expired = membershipRepository.findByStatusAndExpiryDateBefore("ACTIVE", LocalDate.now());
        expired.forEach(m -> m.setStatus("EXPIRED"));
        membershipRepository.saveAll(expired);
    }
}
