package com.settleup.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class SettlementResponse {

    private final Long id;
    private final Long groupId;
    private final Long paidById;
    private final String paidByName;
    private final Long paidToId;
    private final String paidToName;
    private final BigDecimal amount;
    private final LocalDateTime createdAt;

    public SettlementResponse(
            Long id,
            Long groupId,
            Long paidById,
            String paidByName,
            Long paidToId,
            String paidToName,
            BigDecimal amount,
            LocalDateTime createdAt) {

        this.id = id;
        this.groupId = groupId;
        this.paidById = paidById;
        this.paidByName = paidByName;
        this.paidToId = paidToId;
        this.paidToName = paidToName;
        this.amount = amount;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getGroupId() {
        return groupId;
    }

    public Long getPaidById() {
        return paidById;
    }

    public String getPaidByName() {
        return paidByName;
    }

    public Long getPaidToId() {
        return paidToId;
    }

    public String getPaidToName() {
        return paidToName;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
