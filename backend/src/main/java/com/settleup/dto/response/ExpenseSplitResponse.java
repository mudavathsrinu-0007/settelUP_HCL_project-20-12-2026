package com.settleup.dto.response;

import java.math.BigDecimal;

public class ExpenseSplitResponse {

    private final Long userId;
    private final String userName;
    private final BigDecimal amount;

    public ExpenseSplitResponse(
            Long userId,
            String userName,
            BigDecimal amount) {

        this.userId = userId;
        this.userName = userName;
        this.amount = amount;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUserName() {
        return userName;
    }

    public BigDecimal getAmount() {
        return amount;
    }
}
