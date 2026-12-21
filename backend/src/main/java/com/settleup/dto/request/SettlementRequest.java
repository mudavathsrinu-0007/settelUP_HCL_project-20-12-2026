package com.settleup.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class SettlementRequest {

    @NotNull(message = "Sender ID is required")
    @Positive(message = "Sender ID must be positive")
    private Long paidById;

    @NotNull(message = "Receiver ID is required")
    @Positive(message = "Receiver ID must be positive")
    private Long paidToId;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01",
            message = "Amount must be greater than zero")
    @Digits(integer = 13, fraction = 2,
            message = "Invalid settlement amount")
    private BigDecimal amount;

    public Long getPaidById() {
        return paidById;
    }

    public void setPaidById(Long paidById) {
        this.paidById = paidById;
    }

    public Long getPaidToId() {
        return paidToId;
    }

    public void setPaidToId(Long paidToId) {
        this.paidToId = paidToId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
