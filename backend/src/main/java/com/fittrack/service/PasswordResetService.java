package com.fittrack.service;

import com.fittrack.entity.User;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class PasswordResetService {

    private static final Logger log = LoggerFactory.getLogger(PasswordResetService.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    private record OtpEntry(String otp, LocalDateTime expiresAt) {}
    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    public PasswordResetService(
            UserRepository userRepository,
            @Autowired(required = false) JavaMailSender mailSender) {
        this.userRepository = userRepository;
        this.mailSender = mailSender;
    }

    public Map<String, Object> sendOtp(String rawEmail) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new BusinessRuleException("Account is inactive. Contact administration.");
        }

        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        otpStore.put(email, new OtpEntry(otp, LocalDateTime.now().plusMinutes(10)));

        Map<String, Object> response = new HashMap<>();
        if (mailSender != null && mailUsername != null && !mailUsername.isBlank()) {
            try {
                SimpleMailMessage msg = new SimpleMailMessage();
                msg.setFrom(mailUsername);
                msg.setTo(email);
                msg.setSubject("FitTrack Password Reset OTP");
                msg.setText("Hello " + user.getName() + ",\n\nYour FitTrack password reset OTP is: "
                        + otp + "\n\nThis OTP expires in 10 minutes.\n\n- PowerFit Fitness Center");
                mailSender.send(msg);
                response.put("message", "6-digit OTP sent to " + email);
                response.put("delivery", "EMAIL");
                return response;
            } catch (Exception ex) {
                log.warn("SMTP send failed for {}: {}. Falling back to console OTP.", email, ex.getMessage());
            }
        }

        log.info("=== FitTrack Password Reset OTP for {} : {} (valid 10 mins) ===", email, otp);
        response.put("message", "OTP generated (SMTP not configured — check console or use preview code).");
        response.put("delivery", "CONSOLE");
        response.put("devOtp", otp);
        return response;
    }

    public void verifyOtp(String rawEmail, String otp) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase();
        OtpEntry entry = otpStore.get(email);
        if (entry == null) {
            throw new BusinessRuleException("No OTP requested for this email.");
        }
        if (LocalDateTime.now().isAfter(entry.expiresAt())) {
            otpStore.remove(email);
            throw new BusinessRuleException("OTP has expired. Please request a new one.");
        }
        if (!entry.otp().equals(otp == null ? "" : otp.trim())) {
            throw new BusinessRuleException("Invalid OTP code.");
        }
    }

    public void resetPassword(String rawEmail, String otp, String newPassword) {
        if (newPassword == null || newPassword.trim().length() < 4) {
            throw new BusinessRuleException("New password must be at least 4 characters.");
        }
        verifyOtp(rawEmail, otp);
        String email = rawEmail.trim().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setPassword(newPassword.trim());
        userRepository.save(user);
        otpStore.remove(email);
    }
}
