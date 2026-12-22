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
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessRuleException("Invalid email or password"));
        if (!user.getPassword().equals(request.getPassword())) {
            throw new BusinessRuleException("Invalid email or password");
        }
        if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
            throw new BusinessRuleException("User account is inactive");
        }
        return user;
    }
}
