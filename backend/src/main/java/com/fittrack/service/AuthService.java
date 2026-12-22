package com.fittrack.service;

import com.fittrack.dto.LoginRequest;
import com.fittrack.entity.User;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BusinessRuleException("Invalid email or password"));

        if (!user.getPassword().equals(request.getPassword())) {
            throw new BusinessRuleException("Invalid email or password");
        }
        if (request.getRole() != null && !request.getRole().isBlank()
                && !user.getRole().name().equalsIgnoreCase(request.getRole().trim())) {
            throw new BusinessRuleException("Role mismatch: this account is registered as " + user.getRole().name());
        }
        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new BusinessRuleException("User account is inactive. Contact administration.");
        }
        return user;
    }
}
