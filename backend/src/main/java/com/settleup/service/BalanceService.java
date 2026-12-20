package com.settleup.service;

import com.settleup.dto.response.BalanceResponse;
import com.settleup.entity.*;
import com.settleup.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class BalanceService {

    private final GroupMemberRepository memberRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository splitRepository;
    private final SettlementRepository settlementRepository;
    private final GroupService groupService;

    public BalanceService(
            GroupMemberRepository memberRepository,
            ExpenseRepository expenseRepository,
            ExpenseSplitRepository splitRepository,
            SettlementRepository settlementRepository,
            GroupService groupService) {

        this.memberRepository = memberRepository;
        this.expenseRepository = expenseRepository;
        this.splitRepository = splitRepository;
        this.settlementRepository = settlementRepository;
        this.groupService = groupService;
    }

    // Calculate balances of all group members
    public List<BalanceResponse> getBalances(Long groupId) {

        groupService.requireGroupAccess(groupId);

        List<Expense> expenses = expenseRepository
                .findByGroup_IdOrderByCreatedAtDesc(groupId);

        List<ExpenseSplit> splits = splitRepository
                .findByExpense_Group_Id(groupId);

        List<Settlement> settlements = settlementRepository
                .findByGroup_IdOrderByCreatedAtDesc(groupId);

        return memberRepository.findByGroup_Id(groupId)
                .stream()
                .map(member -> calculateBalance(
                        member.getUser(),
                        expenses,
                        splits,
                        settlements))
                .toList();
    }

    // Calculate an individual member's balance
    private BalanceResponse calculateBalance(
            User user,
            List<Expense> expenses,
            List<ExpenseSplit> splits,
            List<Settlement> settlements) {

        Long userId = user.getId();

        BigDecimal totalPaid = expenses.stream()
                .filter(expense -> expense.getPaidBy()
                        .getId().equals(userId))
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalShare = splits.stream()
                .filter(split -> split.getUser()
                        .getId().equals(userId))
                .map(ExpenseSplit::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalSettledPaid = settlements.stream()
                .filter(settlement -> settlement.getPaidBy()
                        .getId().equals(userId))
                .map(Settlement::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalSettledReceived = settlements.stream()
                .filter(settlement -> settlement.getPaidTo()
                        .getId().equals(userId))
                .map(Settlement::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Calculate outstanding net balance
        BigDecimal netBalance = totalPaid
                .subtract(totalShare)
                .add(totalSettledPaid)
                .subtract(totalSettledReceived);

        return new BalanceResponse(
                userId,
                user.getName(),
                totalPaid,
                totalShare,
                totalSettledPaid,
                totalSettledReceived,
                netBalance
        );
    }
}
