package com.fittrack.config;

import com.fittrack.entity.*;
import com.fittrack.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final MembershipPlanRepository planRepository;
    private final TrainerRepository trainerRepository;
    private final MemberRepository memberRepository;
    private final UserRepository userRepository;

    public DataInitializer(
            MembershipPlanRepository planRepository,
            TrainerRepository trainerRepository,
            MemberRepository memberRepository,
            UserRepository userRepository) {
        this.planRepository = planRepository;
        this.trainerRepository = trainerRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        if (planRepository.count() == 0) {
            planRepository.saveAll(List.of(
                    createPlan("Monthly", 30, "1000.00", "Full gym floor & locker access"),
                    createPlan("Quarterly", 90, "2500.00", "3-month plan with 1 fitness assessment"),
                    createPlan("Half-Yearly", 180, "4500.00", "6-month value plan + group classes"),
                    createPlan("Yearly", 365, "8000.00", "Annual unlimited gym + diet guidance"),
                    createPlan("Premium", 365, "12000.00", "All-access + priority trainer & steam")
            ));
        }

        if (trainerRepository.count() == 0) {
            trainerRepository.saveAll(List.of(
                    createTrainer("Arjun Nair", "arjun@powerfit.in", "9900112201", "Weight Training", 6, "42000.00", "06:00 AM - 02:00 PM"),
                    createTrainer("Kiran Deshmukh", "kiran@powerfit.in", "9900112202", "Yoga", 5, "38000.00", "06:00 AM - 12:00 PM"),
                    createTrainer("Suresh Menon", "suresh@powerfit.in", "9900112203", "Cardio", 4, "35000.00", "04:00 PM - 10:00 PM"),
                    createTrainer("Meera Kapoor", "meera@powerfit.in", "9900112204", "CrossFit", 7, "48000.00", "07:00 AM - 03:00 PM")
            ));
        }

        if (memberRepository.count() == 0) {
            memberRepository.saveAll(List.of(
                    createMember("Rahul Sharma", "rahul@gmail.com", "9876543210", "Male", 175.0, 74.0),
                    createMember("Priya Verma", "priya.v@gmail.com", "9876543211", "Female", 163.0, 58.0),
                    createMember("Ramesh Iyer", "ramesh.iyer@gmail.com", "9876543212", "Male", 178.0, 82.0),
                    createMember("Divya Nair", "divya.n@gmail.com", "9876543213", "Female", 166.0, 61.0)
            ));
        }

        if (userRepository.count() == 0) {
            userRepository.saveAll(List.of(
                    createUser("Vikram Malhotra", "admin@powerfit.in", User.Role.ADMIN, null),
                    createUser("Arjun Nair", "arjun@powerfit.in", User.Role.TRAINER, 1L),
                    createUser("Rahul Sharma", "rahul@gmail.com", User.Role.MEMBER, 1L),
                    createUser("Sneha Patel", "reception@powerfit.in", User.Role.RECEPTIONIST, null)
            ));
        }
    }

    private MembershipPlan createPlan(String name, int days, String price, String desc) {
        MembershipPlan p = new MembershipPlan();
        p.setName(name);
        p.setDurationDays(days);
        p.setPrice(new BigDecimal(price));
        p.setDescription(desc);
        return p;
    }

    private Trainer createTrainer(String name, String email, String phone, String spec, int exp, String salary, String avail) {
        Trainer t = new Trainer();
        t.setName(name);
        t.setEmail(email);
        t.setPhone(phone);
        t.setSpecialization(spec);
        t.setExperience(exp);
        t.setSalary(new BigDecimal(salary));
        t.setJoiningDate(LocalDate.now());
        t.setAvailability(avail);
        return t;
    }

    private Member createMember(String name, String email, String phone, String gender, double h, double w) {
        Member m = new Member();
        m.setName(name);
        m.setEmail(email);
        m.setPhone(phone);
        m.setGender(gender);
        m.setJoiningDate(LocalDate.now());
        m.setHeight(h);
        m.setWeight(w);
        return m;
    }

    private User createUser(String name, String email, User.Role role, Long refId) {
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setPassword("fittrack123");
        u.setRole(role);
        u.setReferenceId(refId);
        return u;
    }
}
