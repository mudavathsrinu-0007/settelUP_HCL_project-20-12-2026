package com.settleup.service;

import com.settleup.dto.response.BalanceResponse;
import com.settleup.dto.response.DebtResponse;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class DebtSimplificationService {

    private final BalanceService balanceService;

    public DebtSimplificationService(
            BalanceService balanceService) {

        this.balanceService = balanceService;
    }

    // Generate suggested settlement transactions
    @Transactional
    public List<DebtResponse> getSimplifiedDebts(Long groupId) {

        List<BalanceResponse> members = balanceService
                .getBalances(groupId)
                .stream()
                .filter(member ->
                        member.getNetBalance().signum() != 0)
                .toList();

        BigDecimal[] balances = members.stream()
                .map(BalanceResponse::getNetBalance)
                .toArray(BigDecimal[]::new);

        // Exact minimization for small groups
        if (members.size() <= 10) {

            return minimizeTransactions(
                    members, balances, 0);
        }

        // Efficient fallback for larger groups (does not guarantee absolute minimum)
        return greedySimplification(members, balances);
    }

    // Backtracking to minimize transaction count while keeping every transfer
    // within both participants' outstanding balances
    private List<DebtResponse> minimizeTransactions(
            List<BalanceResponse> members,
            BigDecimal[] balances,
            int start) {

        while (start < balances.length
                && balances[start].signum() == 0) {

            start++;
        }

        if (start == balances.length) {
            return new ArrayList<>();
        }

        List<DebtResponse> best = null;

        for (int i = start + 1; i < balances.length; i++) {

            BigDecimal first = balances[start];
            BigDecimal second = balances[i];

            if (first.signum() * second.signum() >= 0) {
                continue;
            }

            // Cap transfer at the smaller outstanding balance so neither
            // debtor overpays nor creditor receives more than owed
            BigDecimal amount = first.abs().min(second.abs());

            DebtResponse payment;

            if (first.signum() < 0) {

                payment = createDebt(
                        members.get(start), members.get(i), amount);
                balances[start] = first.add(amount);
                balances[i] = second.subtract(amount);

            } else {

                payment = createDebt(
                        members.get(i), members.get(start), amount);
                balances[start] = first.subtract(amount);
                balances[i] = second.add(amount);
            }

            List<DebtResponse> candidate = new ArrayList<>();
            candidate.add(payment);

            // Re-evaluate from start in case balances[start] still has remainder
            candidate.addAll(minimizeTransactions(
                    members, balances, start));

            // Restore balances for the next possibility
            balances[start] = first;
            balances[i] = second;

            if (best == null
                    || candidate.size() < best.size()) {

                best = candidate;
            }

            if (first.add(second).signum() == 0) {
                break;
            }
        }

        if (best == null) {

            throw new IllegalStateException(
                    "Group balances are inconsistent");
        }

        return best;
    }

    // Greedy approach for larger groups
    private List<DebtResponse> greedySimplification(
            List<BalanceResponse> members,
            BigDecimal[] balances) {

        List<DebtResponse> debts = new ArrayList<>();

        while (true) {

            int debtor = -1;
            int creditor = -1;

            for (int i = 0; i < balances.length; i++) {

                if (balances[i].signum() < 0
                        && (debtor == -1
                        || balances[i].compareTo(
                                balances[debtor]) < 0)) {

                    debtor = i;
                }

                if (balances[i].signum() > 0
                        && (creditor == -1
                        || balances[i].compareTo(
                                balances[creditor]) > 0)) {

                    creditor = i;
                }
            }

            if (debtor == -1 && creditor == -1) {
                break;
            }

            if (debtor == -1 || creditor == -1) {

                throw new IllegalStateException(
                        "Group balances are inconsistent");
            }

            BigDecimal amount = balances[debtor]
                    .abs().min(balances[creditor]);

            debts.add(createDebt(
                    members.get(debtor),
                    members.get(creditor),
                    amount));

            balances[debtor] =
                    balances[debtor].add(amount);

            balances[creditor] =
                    balances[creditor].subtract(amount);
        }

        return debts;
    }

    // Build debt response DTO
    private DebtResponse createDebt(
            BalanceResponse from,
            BalanceResponse to,
            BigDecimal amount) {

        return new DebtResponse(
                from.getMemberId(),
                from.getMemberName(),
                from.getLinkedUserId(),
                from.isGuest(),
                to.getMemberId(),
                to.getMemberName(),
                amount
        );
    }
}
