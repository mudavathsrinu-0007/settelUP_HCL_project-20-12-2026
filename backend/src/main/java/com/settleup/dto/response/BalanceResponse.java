package com.settleup.dto.response;

import java.math.BigDecimal;

public class BalanceResponse {

    private final Long memberId;
    private final String memberName;
    private final Long linkedUserId;
    private final boolean guest;
    private final BigDecimal totalPaid;
    private final BigDecimal totalShare;
    private final BigDecimal totalSettledPaid;
    private final BigDecimal totalSettledReceived;
    private final BigDecimal netBalance;

    public BalanceResponse(
            Long memberId,
            String memberName,
            Long linkedUserId,
            boolean guest,
            BigDecimal totalPaid,
            BigDecimal totalShare,
            BigDecimal totalSettledPaid,
            BigDecimal totalSettledReceived,
            BigDecimal netBalance) {

        this.memberId = memberId;
        this.memberName = memberName;
        this.linkedUserId = linkedUserId;
        this.guest = guest;
        this.totalPaid = totalPaid;
        this.totalShare = totalShare;
        this.totalSettledPaid = totalSettledPaid;
        this.totalSettledReceived = totalSettledReceived;
        this.netBalance = netBalance;
    }

    public Long getMemberId() {
        return memberId;
    }

    public String getMemberName() {
        return memberName;
    }

    public Long getLinkedUserId() {
        return linkedUserId;
    }

    public boolean isGuest() {
        return guest;
    }

    public BigDecimal getTotalPaid() {
        return totalPaid;
    }

    public BigDecimal getTotalShare() {
        return totalShare;
    }

    public BigDecimal getTotalSettledPaid() {
        return totalSettledPaid;
    }

    public BigDecimal getTotalSettledReceived() {
        return totalSettledReceived;
    }

    public BigDecimal getNetBalance() {
        return netBalance;
    }
}
