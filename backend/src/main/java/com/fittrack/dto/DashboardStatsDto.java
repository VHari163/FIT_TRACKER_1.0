package com.fittrack.dto;

import java.math.BigDecimal;

public class DashboardStatsDto {
    private long totalMembers;
    private long activeMemberships;
    private long expiredMemberships;
    private long totalTrainers;
    private long todaysAttendance;
    private BigDecimal monthlyRevenue;
    private BigDecimal pendingPayments;

    public long getTotalMembers() { return totalMembers; }
    public void setTotalMembers(long totalMembers) { this.totalMembers = totalMembers; }
    public long getActiveMemberships() { return activeMemberships; }
    public void setActiveMemberships(long activeMemberships) { this.activeMemberships = activeMemberships; }
    public long getExpiredMemberships() { return expiredMemberships; }
    public void setExpiredMemberships(long expiredMemberships) { this.expiredMemberships = expiredMemberships; }
    public long getTotalTrainers() { return totalTrainers; }
    public void setTotalTrainers(long totalTrainers) { this.totalTrainers = totalTrainers; }
    public long getTodaysAttendance() { return todaysAttendance; }
    public void setTodaysAttendance(long todaysAttendance) { this.todaysAttendance = todaysAttendance; }
    public BigDecimal getMonthlyRevenue() { return monthlyRevenue; }
    public void setMonthlyRevenue(BigDecimal monthlyRevenue) { this.monthlyRevenue = monthlyRevenue; }
    public BigDecimal getPendingPayments() { return pendingPayments; }
    public void setPendingPayments(BigDecimal pendingPayments) { this.pendingPayments = pendingPayments; }
}
