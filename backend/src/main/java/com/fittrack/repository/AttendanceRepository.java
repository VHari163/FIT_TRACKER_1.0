package com.fittrack.repository;

import com.fittrack.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByMemberId(Long memberId);
    List<Attendance> findByAttendanceDate(LocalDate date);
    long countByAttendanceDate(LocalDate date);
    Optional<Attendance> findFirstByMemberIdAndCheckOutIsNull(Long memberId);
}
