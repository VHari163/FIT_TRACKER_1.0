package com.fittrack.repository;

import com.fittrack.entity.Membership;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface MembershipRepository extends JpaRepository<Membership, Long> {
    List<Membership> findByMemberId(Long memberId);
    List<Membership> findByStatus(String status);
    long countByStatus(String status);
    List<Membership> findByStatusAndExpiryDateBefore(String status, LocalDate date);
    boolean existsByMemberIdAndStatusAndExpiryDateGreaterThanEqual(Long memberId, String status, LocalDate date);
}
