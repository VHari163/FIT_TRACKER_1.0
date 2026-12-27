package com.fittrack.service;

import com.fittrack.dto.PaymentRequest;
import com.fittrack.entity.Member;
import com.fittrack.entity.Membership;
import com.fittrack.entity.Payment;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.MembershipRepository;
import com.fittrack.repository.PaymentRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final MemberRepository memberRepository;
    private final MembershipRepository membershipRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            MemberRepository memberRepository,
            MembershipRepository membershipRepository) {
        this.paymentRepository = paymentRepository;
        this.memberRepository = memberRepository;
        this.membershipRepository = membershipRepository;
    }

    public Payment recordPayment(PaymentRequest req) {
        Member member = memberRepository.findById(req.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        if (req.getPaidAmount().compareTo(req.getTotalAmount()) > 0) {
            throw new BusinessRuleException("Paid amount cannot exceed total amount");
        }

        Membership membership = null;
        if (req.getMembershipId() != null) {
            membership = membershipRepository.findById(req.getMembershipId()).orElse(null);
        }

        BigDecimal balance = req.getTotalAmount().subtract(req.getPaidAmount());
        String status = balance.compareTo(BigDecimal.ZERO) == 0 ? "PAID" : "PARTIAL";

        Payment payment = new Payment();
        payment.setMember(member);
        payment.setMembership(membership);
        payment.setTotalAmount(req.getTotalAmount());
        payment.setPaidAmount(req.getPaidAmount());
        payment.setBalanceAmount(balance);
        payment.setPaymentDate(req.getPaymentDate() != null ? req.getPaymentDate() : LocalDate.now());
        payment.setPaymentMethod(req.getPaymentMethod());
        payment.setTransactionReference(req.getTransactionReference());
        payment.setPaymentStatus(status);
        return paymentRepository.save(payment);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public List<Payment> getMemberPayments(Long memberId) {
        return paymentRepository.findByMemberId(memberId);
    }

    public List<Payment> getPendingPayments() {
        return paymentRepository.findByBalanceAmountGreaterThan(BigDecimal.ZERO);
    }

    public Payment refundPayment(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        payment.setPaymentStatus("REFUNDED");
        return paymentRepository.save(payment);
    }

    public Payment payBalance(Long paymentId, BigDecimal amount, String method, String reference) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        if ("REFUNDED".equalsIgnoreCase(payment.getPaymentStatus())) {
            throw new BusinessRuleException("Cannot pay toward a refunded payment");
        }
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessRuleException("Payment amount must be positive");
        }
        if (amount.compareTo(payment.getBalanceAmount()) > 0) {
            throw new BusinessRuleException("Amount exceeds remaining balance of " + payment.getBalanceAmount());
        }

        BigDecimal newPaid = payment.getPaidAmount().add(amount);
        BigDecimal newBalance = payment.getBalanceAmount().subtract(amount);
        payment.setPaidAmount(newPaid);
        payment.setBalanceAmount(newBalance);
        payment.setPaymentDate(LocalDate.now());
        if (method != null && !method.isBlank()) {
            payment.setPaymentMethod(method);
        }
        if (reference != null && !reference.isBlank()) {
            payment.setTransactionReference(reference);
        }
        payment.setPaymentStatus(newBalance.compareTo(BigDecimal.ZERO) == 0 ? "PAID" : "PARTIAL");
        return paymentRepository.save(payment);
    }
}
