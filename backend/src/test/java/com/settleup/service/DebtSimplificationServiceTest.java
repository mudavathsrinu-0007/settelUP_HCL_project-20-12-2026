package com.settleup.service;

import com.settleup.dto.response.BalanceResponse;
import com.settleup.dto.response.DebtResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DebtSimplificationServiceTest {

    @Mock
    private BalanceService balanceService;

    @InjectMocks
    private DebtSimplificationService debtSimplificationService;

    @Test
    void multipleCreditorsAndDebtorsProduceExecutableMinimumTransfers() {
        List<BalanceResponse> balances = List.of(
                balance(1L, "Srinu", "-500.00"),
                balance(2L, "Rahul", "-300.00"),
                balance(3L, "Ravi", "400.00"),
                balance(4L, "Outsider", "400.00")
        );
        when(balanceService.getBalances(1L)).thenReturn(balances);

        List<DebtResponse> debts = debtSimplificationService.getSimplifiedDebts(1L);

        assertEquals(3, debts.size());
        assertAllDebtsExecutableAndSettleToZero(balances, debts);
    }

    @Test
    void exactMatchingPairsMinimizeTransactionCount() {
        List<BalanceResponse> balances = List.of(
                balance(1L, "U1", "-300.00"),
                balance(2L, "U2", "-200.00"),
                balance(3L, "U3", "200.00"),
                balance(4L, "U4", "300.00")
        );
        when(balanceService.getBalances(2L)).thenReturn(balances);

        List<DebtResponse> debts = debtSimplificationService.getSimplifiedDebts(2L);

        assertEquals(2, debts.size());
        assertAllDebtsExecutableAndSettleToZero(balances, debts);
    }

    @Test
    void largeGroupGreedyFallbackProducesExecutableTransfers() {
        List<BalanceResponse> balances = new ArrayList<>();
        for (long i = 1; i <= 6; i++) {
            balances.add(balance(i, "Debtor" + i, "-100.00"));
        }
        for (long i = 7; i <= 12; i++) {
            balances.add(balance(i, "Creditor" + i, "100.00"));
        }
        when(balanceService.getBalances(3L)).thenReturn(balances);

        List<DebtResponse> debts = debtSimplificationService.getSimplifiedDebts(3L);

        assertEquals(6, debts.size());
        assertAllDebtsExecutableAndSettleToZero(balances, debts);
    }

    private static BalanceResponse balance(Long id, String name, String net) {
        return new BalanceResponse(
                id,
                name,
                id,
                false,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                new BigDecimal(net)
        );
    }

    private static void assertAllDebtsExecutableAndSettleToZero(
            List<BalanceResponse> initial, List<DebtResponse> debts) {

        Map<Long, BigDecimal> remaining = new HashMap<>();
        for (BalanceResponse b : initial) {
            remaining.put(b.getMemberId(), b.getNetBalance());
        }

        for (DebtResponse debt : debts) {
            BigDecimal senderBal = remaining.get(debt.getFromMemberId());
            BigDecimal receiverBal = remaining.get(debt.getToMemberId());
            BigDecimal amount = debt.getAmount();

            assertTrue(amount.signum() > 0, "Transfer amount must be positive");
            assertTrue(senderBal.signum() < 0, "Sender must have negative balance");
            assertTrue(receiverBal.signum() > 0, "Receiver must have positive balance");

            BigDecimal maxAllowed = senderBal.abs().min(receiverBal);
            assertTrue(amount.compareTo(maxAllowed) <= 0,
                    "Transfer exceeds allowed balance");

            remaining.put(debt.getFromMemberId(), senderBal.add(amount));
            remaining.put(debt.getToMemberId(), receiverBal.subtract(amount));
        }

        for (BigDecimal bal : remaining.values()) {
            assertEquals(0, bal.signum(), "All balances must settle to zero");
        }
    }
}
