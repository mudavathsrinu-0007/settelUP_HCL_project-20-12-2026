package com.settleup.dto.response;

import java.math.BigDecimal;

public class DebtResponse {

    private final Long fromUserId;
    private final String fromUserName;
    private final Long toUserId;
    private final String toUserName;
    private final BigDecimal amount;

    public DebtResponse(
            Long fromUserId,
            String fromUserName,
            Long toUserId,
            String toUserName,
            BigDecimal amount) {

        this.fromUserId = fromUserId;
        this.fromUserName = fromUserName;
        this.toUserId = toUserId;
        this.toUserName = toUserName;
        this.amount = amount;
    }

    public Long getFromUserId() {
        return fromUserId;
    }

    public String getFromUserName() {
        return fromUserName;
    }

    public Long getToUserId() {
        return toUserId;
    }

    public String getToUserName() {
        return toUserName;
    }

    public BigDecimal getAmount() {
        return amount;
    }
}
