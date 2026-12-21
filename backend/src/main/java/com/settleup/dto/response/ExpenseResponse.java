package com.settleup.dto.response;

import com.settleup.enums.SplitType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ExpenseResponse {

    private final Long id;
    private final Long groupId;
    private final String description;
    private final BigDecimal amount;
    private final Long paidById;
    private final String paidByName;
    private final SplitType splitType;
    private final List<ExpenseSplitResponse> splits;
    private final LocalDateTime createdAt;

    public ExpenseResponse(
            Long id,
            Long groupId,
            String description,
            BigDecimal amount,
            Long paidById,
            String paidByName,
            SplitType splitType,
            List<ExpenseSplitResponse> splits,
            LocalDateTime createdAt) {

        this.id = id;
        this.groupId = groupId;
        this.description = description;
        this.amount = amount;
        this.paidById = paidById;
        this.paidByName = paidByName;
        this.splitType = splitType;
        this.splits = splits;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getGroupId() {
        return groupId;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public Long getPaidById() {
        return paidById;
    }

    public String getPaidByName() {
        return paidByName;
    }

    public SplitType getSplitType() {
        return splitType;
    }

    public List<ExpenseSplitResponse> getSplits() {
        return splits;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
