package com.fittrack.service;

import com.fittrack.entity.Attendance;
import com.fittrack.entity.Member;
import com.fittrack.exception.BusinessRuleException;
import com.fittrack.exception.ResourceNotFoundException;
import com.fittrack.repository.AttendanceRepository;
import com.fittrack.repository.MemberRepository;
import com.fittrack.repository.MembershipRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final MemberRepository memberRepository;
    private final MembershipRepository membershipRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            MemberRepository memberRepository,
            MembershipRepository membershipRepository) {
        this.attendanceRepository = attendanceRepository;
        this.memberRepository = memberRepository;
        this.membershipRepository = membershipRepository;
    }

    public Attendance checkIn(Long memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        if (!"ACTIVE".equalsIgnoreCase(member.getStatus())) {
            throw new BusinessRuleException("Only active members can check in");
        }

        boolean hasValidPlan = membershipRepository
                .existsByMemberIdAndStatusAndExpiryDateGreaterThanEqual(memberId, "ACTIVE", LocalDate.now());
        if (!hasValidPlan) {
            throw new BusinessRuleException("Check-in rejected: No active valid membership found");
        }

        attendanceRepository.findFirstByMemberIdAndCheckOutIsNull(memberId).ifPresent(open -> {
            throw new BusinessRuleException("Member is already checked in; please check out first");
        });

        Attendance attendance = new Attendance();
        attendance.setMember(member);
        attendance.setAttendanceDate(LocalDate.now());
        attendance.setCheckIn(LocalTime.now());
        return attendanceRepository.save(attendance);
    }

    public Attendance checkOut(Long attendanceId, String correctionNote) {
        Attendance attendance = attendanceRepository.findById(attendanceId)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found"));

        if (attendance.getCheckOut() != null) {
            throw new BusinessRuleException("Member has already checked out for this session");
        }

        LocalTime now = LocalTime.now();
        if (now.isBefore(attendance.getCheckIn())) {
            throw new BusinessRuleException("Check-out time cannot be earlier than check-in time");
        }

        attendance.setCheckOut(now);
        if (correctionNote != null && !correctionNote.isBlank()) {
            attendance.setCorrectionNote(correctionNote);
        }
        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getDailyAttendance(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date != null ? date : LocalDate.now());
    }

    public List<Attendance> getMemberAttendance(Long memberId) {
        return attendanceRepository.findByMemberId(memberId);
    }
}
