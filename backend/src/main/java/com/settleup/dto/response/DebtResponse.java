package com.settleup.dto.response;

import java.math.BigDecimal;

public class DebtResponse {

    private final Long fromMemberId;
    private final String fromMemberName;
    private final Long fromLinkedUserId;
    private final boolean fromGuest;
    private final Long toMemberId;
    private final String toMemberName;
    private final BigDecimal amount;

    public DebtResponse(
            Long fromMemberId,
            String fromMemberName,
            Long fromLinkedUserId,
            boolean fromGuest,
            Long toMemberId,
            String toMemberName,
            BigDecimal amount) {

        this.fromMemberId = fromMemberId;
        this.fromMemberName = fromMemberName;
        this.fromLinkedUserId = fromLinkedUserId;
        this.fromGuest = fromGuest;
        this.toMemberId = toMemberId;
        this.toMemberName = toMemberName;
        this.amount = amount;
    }

    public Long getFromMemberId() {
        return fromMemberId;
    }

    public String getFromMemberName() {
        return fromMemberName;
    }

    public Long getFromLinkedUserId() {
        return fromLinkedUserId;
    }

    public boolean isFromGuest() {
        return fromGuest;
    }

    public Long getToMemberId() {
        return toMemberId;
    }

    public String getToMemberName() {
        return toMemberName;
    }

    public BigDecimal getAmount() {
        return amount;
    }
}
