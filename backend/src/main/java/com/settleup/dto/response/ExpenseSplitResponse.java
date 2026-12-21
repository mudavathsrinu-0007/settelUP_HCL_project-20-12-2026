package com.settleup.dto.response;

import java.math.BigDecimal;

public class ExpenseSplitResponse {

    private final Long memberId;
    private final String memberName;
    private final BigDecimal amount;

    public ExpenseSplitResponse(
            Long memberId,
            String memberName,
            BigDecimal amount) {

        this.memberId = memberId;
        this.memberName = memberName;
        this.amount = amount;
    }

    public Long getMemberId() {
        return memberId;
    }

    public String getMemberName() {
        return memberName;
    }

    public BigDecimal getAmount() {
        return amount;
    }
}
