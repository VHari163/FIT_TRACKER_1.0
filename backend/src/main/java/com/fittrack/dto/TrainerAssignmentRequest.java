package com.fittrack.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class TrainerAssignmentRequest {
    @NotNull
    private Long memberId;
    @NotNull
    private Long trainerId;
    @NotNull
    private LocalDate startDate;
    @NotNull
    private LocalDate endDate;

    public Long getMemberId() { return memberId; }
    public void setMemberId(Long memberId) { this.memberId = memberId; }
    public Long getTrainerId() { return trainerId; }
    public void setTrainerId(Long trainerId) { this.trainerId = trainerId; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }
}
