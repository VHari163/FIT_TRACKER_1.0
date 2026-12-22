package com.fittrack.controller;

import com.fittrack.dto.MembershipRequest;
import com.fittrack.entity.Membership;
import com.fittrack.entity.MembershipPlan;
import com.fittrack.service.MembershipService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/memberships")
@CrossOrigin(origins = "*")
public class MembershipController {

    private final MembershipService membershipService;

    public MembershipController(MembershipService membershipService) {
        this.membershipService = membershipService;
    }

    @GetMapping("/plans")
    public ResponseEntity<List<MembershipPlan>> getPlans() {
        return ResponseEntity.ok(membershipService.getAllPlans());
    }

    @PostMapping("/plans")
    public ResponseEntity<MembershipPlan> createPlan(@Valid @RequestBody MembershipPlan plan) {
        return ResponseEntity.status(HttpStatus.CREATED).body(membershipService.createPlan(plan));
    }

    @PutMapping("/plans/{id}")
    public ResponseEntity<MembershipPlan> updatePlan(@PathVariable Long id, @Valid @RequestBody MembershipPlan plan) {
        return ResponseEntity.ok(membershipService.updatePlan(id, plan));
    }

    @DeleteMapping("/plans/{id}")
    public ResponseEntity<Void> deletePlan(@PathVariable Long id) {
        membershipService.deletePlan(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping
    public ResponseEntity<Membership> createMembership(@Valid @RequestBody MembershipRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(membershipService.createMembership(req));
    }

    @GetMapping
    public ResponseEntity<List<Membership>> getAllMemberships() {
        return ResponseEntity.ok(membershipService.getAllMemberships());
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<Membership>> getMemberMemberships(@PathVariable Long memberId) {
        return ResponseEntity.ok(membershipService.getMembershipsByMember(memberId));
    }
}
