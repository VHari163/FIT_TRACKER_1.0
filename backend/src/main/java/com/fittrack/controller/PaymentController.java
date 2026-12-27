package com.fittrack.controller;

import com.fittrack.dto.PaymentRequest;
import com.fittrack.entity.Payment;
import com.fittrack.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public ResponseEntity<Payment> recordPayment(@Valid @RequestBody PaymentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(paymentService.recordPayment(req));
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/member/{id}")
    public ResponseEntity<List<Payment>> getMemberPayments(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.getMemberPayments(id));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<Payment>> getPendingPayments() {
        return ResponseEntity.ok(paymentService.getPendingPayments());
    }

    @PutMapping("/{id}/refund")
    public ResponseEntity<Payment> refundPayment(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.refundPayment(id));
    }

    @PutMapping("/{id}/pay-balance")
    public ResponseEntity<Payment> payBalance(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        BigDecimal amount = new BigDecimal(String.valueOf(body.get("amount")));
        String method = body.get("paymentMethod") != null ? String.valueOf(body.get("paymentMethod")) : "UPI";
        String reference = body.get("transactionReference") != null ? String.valueOf(body.get("transactionReference")) : null;
        return ResponseEntity.ok(paymentService.payBalance(id, amount, method, reference));
    }
}
