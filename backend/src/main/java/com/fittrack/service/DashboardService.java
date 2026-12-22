package com.fittrack.service;

import com.fittrack.dto.DashboardStatsDto;
import com.fittrack.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class DashboardService {

    private final MemberRepository memberRepository;
    private final MembershipRepository membershipRepository;
    private final TrainerRepository trainerRepository;
    private final AttendanceRepository attendanceRepository;
    private final PaymentRepository paymentRepository;

    public DashboardService(
            MemberRepository memberRepository,
            MembershipRepository membershipRepository,
            TrainerRepository trainerRepository,
            AttendanceRepository attendanceRepository,
            PaymentRepository paymentRepository) {
        this.memberRepository = memberRepository;
        this.membershipRepository = membershipRepository;
        this.trainerRepository = trainerRepository;
        this.attendanceRepository = attendanceRepository;
        this.paymentRepository = paymentRepository;
    }

    public DashboardStatsDto getStats() {
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);

        DashboardStatsDto dto = new DashboardStatsDto();
        dto.setTotalMembers(memberRepository.count());
        dto.setActiveMemberships(membershipRepository.countByStatus("ACTIVE"));
        dto.setExpiredMemberships(membershipRepository.countByStatus("EXPIRED"));
        dto.setTotalTrainers(trainerRepository.count());
        dto.setTodaysAttendance(attendanceRepository.countByAttendanceDate(today));
        dto.setMonthlyRevenue(paymentRepository.sumRevenueBetween(monthStart, today));
        dto.setPendingPayments(paymentRepository.sumPendingBalances());
        return dto;
    }
}
