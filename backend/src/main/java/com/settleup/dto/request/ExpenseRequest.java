package com.settleup.dto.request;

import com.settleup.enums.SplitType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

public class ExpenseRequest {

    @NotBlank(message = "Description is required")
    @Size(max = 255, message = "Description is too long")
    private String description;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01",
            message = "Amount must be greater than zero")
    @Digits(integer = 13, fraction = 2,
            message = "Invalid expense amount")
    private BigDecimal amount;

    @NotNull(message = "Payer ID is required")
    @Positive(message = "Payer ID must be positive")
    private Long paidById;

    @NotNull(message = "Split type is required")
    private SplitType splitType;

    // Validate each participating member
    @NotEmpty(message = "At least one participant is required")
    private List<@NotNull @Valid ExpenseSplitRequest> splits;

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public Long getPaidById() {
        return paidById;
    }

    public void setPaidById(Long paidById) {
        this.paidById = paidById;
    }

    public SplitType getSplitType() {
        return splitType;
    }

    public void setSplitType(SplitType splitType) {
        this.splitType = splitType;
    }

    public List<ExpenseSplitRequest> getSplits() {
        return splits;
    }

    public void setSplits(List<ExpenseSplitRequest> splits) {
        this.splits = splits;
    }
}
