package com.settleup.service;

import com.settleup.dto.request.*;
import com.settleup.dto.response.*;
import com.settleup.entity.*;
import com.settleup.repository.*;
import com.settleup.exception.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@Transactional
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository splitRepository;
    private final UserRepository userRepository;
    private final GroupService groupService;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            ExpenseSplitRepository splitRepository,
            UserRepository userRepository,
            GroupService groupService) {

        this.expenseRepository = expenseRepository;
        this.splitRepository = splitRepository;
        this.userRepository = userRepository;
        this.groupService = groupService;
    }

    // Create expense and save calculated shares
    public ExpenseResponse createExpense(
            Long groupId, ExpenseRequest request) {

        ExpenseGroup group =
                groupService.lockGroupForUpdate(groupId);

        groupService.requireMembership(
                groupId, request.getPaidById());

        User payer = userRepository
                .findById(request.getPaidById())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Payer not found"));

        List<ExpenseSplitRequest> participants =
                request.getSplits();

        validateParticipants(groupId, participants);

        BigDecimal amount = request.getAmount()
                .setScale(2, RoundingMode.UNNECESSARY);

        List<BigDecimal> shares = switch (request.getSplitType()) {

            case EQUAL ->
                    calculateEqualShares(amount, participants.size());

            case EXACT ->
                    calculateExactShares(amount, participants);

            case PERCENTAGE ->
                    calculatePercentageShares(amount, participants);
        };

        Expense expense = new Expense();
        expense.setGroup(group);
        expense.setDescription(request.getDescription().trim());
        expense.setAmount(amount);
        expense.setPaidBy(payer);
        expense.setSplitType(request.getSplitType());

        expenseRepository.save(expense);

        List<ExpenseSplit> expenseSplits = new ArrayList<>();

        // Save each participant's monetary share
        for (int i = 0; i < participants.size(); i++) {

            User user = userRepository
                    .findById(participants.get(i).getUserId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("User not found"));

            ExpenseSplit split = new ExpenseSplit();
            split.setExpense(expense);
            split.setUser(user);
            split.setAmount(shares.get(i));

            expenseSplits.add(split);
        }

        splitRepository.saveAll(expenseSplits);

        return toResponse(expense);
    }

    // Prevent duplicate and unauthorized participants
    private void validateParticipants(
            Long groupId,
            List<ExpenseSplitRequest> participants) {

        Set<Long> userIds = new HashSet<>();

        for (ExpenseSplitRequest participant : participants) {

            if (!userIds.add(participant.getUserId())) {

                throw new BadRequestException(
                        "Duplicate expense participant");
            }

            groupService.requireMembership(
                    groupId, participant.getUserId());
        }
    }

    // EQUAL splitting with rounding adjustment
    private List<BigDecimal> calculateEqualShares(
            BigDecimal amount, int count) {

        long totalCents = amount.movePointRight(2)
                .longValueExact();

        long baseCents = totalCents / count;
        long remainingCents = totalCents % count;

        List<BigDecimal> shares = new ArrayList<>();

        for (int i = 0; i < count; i++) {

            long cents = baseCents;

            if (i < remainingCents) {
                cents++;
            }

            shares.add(BigDecimal.valueOf(cents, 2));
        }

        return shares;
    }

    // EXACT splitting
    private List<BigDecimal> calculateExactShares(
            BigDecimal amount,
            List<ExpenseSplitRequest> participants) {

        List<BigDecimal> shares = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (ExpenseSplitRequest participant : participants) {

            BigDecimal value = participant.getValue();

            if (value == null || value.signum() < 0) {

                throw new BadRequestException(
                        "Valid exact split amount is required");
            }

            value = value.setScale(
                    2, RoundingMode.UNNECESSARY);

            shares.add(value);
            total = total.add(value);
        }

        if (total.compareTo(amount) != 0) {

            throw new BadRequestException(
                    "Exact shares must equal total expense amount");
        }

        return shares;
    }

    // PERCENTAGE splitting with precise rounding
    private List<BigDecimal> calculatePercentageShares(
            BigDecimal amount,
            List<ExpenseSplitRequest> participants) {

        BigDecimal totalPercentage = BigDecimal.ZERO;

        for (ExpenseSplitRequest participant : participants) {

            BigDecimal value = participant.getValue();

            if (value == null
                    || value.signum() < 0
                    || value.compareTo(
                            new BigDecimal("100")) > 0) {

                throw new BadRequestException(
                        "Percentage must be between 0 and 100");
            }

            totalPercentage = totalPercentage.add(value);
        }

        if (totalPercentage.compareTo(
                new BigDecimal("100")) != 0) {

            throw new BadRequestException(
                    "Total percentage must be 100");
        }

        List<BigDecimal> shares = new ArrayList<>();
        List<BigDecimal> remainders = new ArrayList<>();
        BigDecimal allocated = BigDecimal.ZERO;

        for (ExpenseSplitRequest participant : participants) {

            BigDecimal rawShare = amount
                    .multiply(participant.getValue())
                    .movePointLeft(2);

            BigDecimal roundedShare = rawShare.setScale(
                    2, RoundingMode.DOWN);

            shares.add(roundedShare);
            remainders.add(rawShare.subtract(roundedShare));

            allocated = allocated.add(roundedShare);
        }

        // Distribute remaining cents by largest remainder
        int remainingCents = amount.subtract(allocated)
                .movePointRight(2)
                .intValueExact();

        List<Integer> indexes = new ArrayList<>();

        for (int i = 0; i < participants.size(); i++) {
            indexes.add(i);
        }

        indexes.sort((a, b) ->
                remainders.get(b).compareTo(remainders.get(a)));

        for (int i = 0; i < remainingCents; i++) {

            int index = indexes.get(i);

            shares.set(index, shares.get(index)
                    .add(new BigDecimal("0.01")));
        }

        return shares;
    }

    // Retrieve group expense history
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpenses(Long groupId) {

        groupService.requireGroupAccess(groupId);

        return expenseRepository
                .findByGroup_IdOrderByCreatedAtDesc(groupId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Convert expense entity into response DTO
    private ExpenseResponse toResponse(Expense expense) {

        List<ExpenseSplitResponse> splits = splitRepository
                .findByExpense_Id(expense.getId())
                .stream()
                .map(split -> new ExpenseSplitResponse(
                        split.getUser().getId(),
                        split.getUser().getName(),
                        split.getAmount()))
                .toList();

        return new ExpenseResponse(
                expense.getId(),
                expense.getGroup().getId(),
                expense.getDescription(),
                expense.getAmount(),
                expense.getPaidBy().getId(),
                expense.getPaidBy().getName(),
                expense.getSplitType(),
                splits,
                expense.getCreatedAt()
        );
    }
}
