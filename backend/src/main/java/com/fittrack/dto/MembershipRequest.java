package com.fittrack.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class MembershipRequest {
    @NotNull
    private Long memberId;
    @NotNull
    private Long planId;
    private LocalDate startDate;

    public Long getMemberId() { return memberId; }
    public void setMemberId(Long memberId) { this.memberId = memberId; }
    public Long getPlanId() { return planId; }
    public void setPlanId(Long planId) { this.planId = planId; }
    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }
}
