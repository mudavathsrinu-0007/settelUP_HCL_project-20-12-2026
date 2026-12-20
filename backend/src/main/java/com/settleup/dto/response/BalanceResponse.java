package com.settleup.dto.response;

import java.math.BigDecimal;

public class BalanceResponse {

    private final Long userId;
    private final String userName;
    private final BigDecimal totalPaid;
    private final BigDecimal totalShare;
    private final BigDecimal totalSettledPaid;
    private final BigDecimal totalSettledReceived;
    private final BigDecimal netBalance;

    public BalanceResponse(
            Long userId,
            String userName,
            BigDecimal totalPaid,
            BigDecimal totalShare,
            BigDecimal totalSettledPaid,
            BigDecimal totalSettledReceived,
            BigDecimal netBalance) {

        this.userId = userId;
        this.userName = userName;
        this.totalPaid = totalPaid;
        this.totalShare = totalShare;
        this.totalSettledPaid = totalSettledPaid;
        this.totalSettledReceived = totalSettledReceived;
        this.netBalance = netBalance;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUserName() {
        return userName;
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
