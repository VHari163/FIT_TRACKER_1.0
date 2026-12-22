package com.fittrack.repository;

import com.fittrack.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByMemberId(Long memberId);
    List<Payment> findByBalanceAmountGreaterThan(BigDecimal zero);

    @Query("SELECT COALESCE(SUM(p.paidAmount), 0) FROM Payment p WHERE p.paymentStatus <> 'REFUNDED' AND p.paymentDate BETWEEN :start AND :end")
    BigDecimal sumRevenueBetween(LocalDate start, LocalDate end);

    @Query("SELECT COALESCE(SUM(p.balanceAmount), 0) FROM Payment p WHERE p.paymentStatus <> 'REFUNDED'")
    BigDecimal sumPendingBalances();
}
