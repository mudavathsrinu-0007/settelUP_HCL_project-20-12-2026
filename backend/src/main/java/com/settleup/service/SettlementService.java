package com.settleup.service;

import com.settleup.dto.request.SettlementRequest;
import com.settleup.dto.response.*;
import com.settleup.entity.*;
import com.settleup.repository.*;
import com.settleup.exception.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class SettlementService {

    private final SettlementRepository settlementRepository;
    private final MemberService memberService;
    private final GroupService groupService;
    private final BalanceService balanceService;

    public SettlementService(
            SettlementRepository settlementRepository,
            MemberService memberService,
            GroupService groupService,
            BalanceService balanceService) {

        this.settlementRepository = settlementRepository;
        this.memberService = memberService;
        this.groupService = groupService;
        this.balanceService = balanceService;
    }

    // Record a repayment between group participants
    public SettlementResponse createSettlement(
            Long groupId, SettlementRequest request) {

        ExpenseGroup group =
                groupService.lockGroupForUpdate(groupId);

        User currentUser = groupService.getCurrentUser();

        Long paidById = request.getPaidById();
        Long paidToId = request.getPaidToId();

        if (paidById.equals(paidToId)) {

            throw new BadRequestException(
                    "Cannot settle money with yourself");
        }

        groupService.requireMembership(groupId, paidById);
        groupService.requireMembership(groupId, paidToId);

        Member sender = memberService.getMemberEntity(paidById);
        Member receiver = memberService.getMemberEntity(paidToId);

        // Linked account holders must record their own repayments;
        // guest-member repayments can be recorded by any authenticated group member
        if (sender.getUser() != null
                && !currentUser.getId().equals(sender.getUser().getId())) {

            throw new AccessDeniedException(
                    "You can only record your own repayments");
        }

        validateSettlement(
                groupId,
                paidById,
                paidToId,
                request.getAmount());

        Settlement settlement = new Settlement();

        settlement.setGroup(group);
        settlement.setPaidBy(sender);
        settlement.setPaidTo(receiver);
        settlement.setRecordedBy(currentUser);
        settlement.setAmount(request.getAmount());

        settlementRepository.save(settlement);

        return toResponse(settlement);
    }

    // Prevent invalid and excessive repayments
    private void validateSettlement(
            Long groupId,
            Long senderId,
            Long receiverId,
            BigDecimal amount) {

        List<BalanceResponse> balances =
                balanceService.getBalances(groupId);

        BigDecimal senderBalance = balances.stream()
                .filter(balance ->
                        balance.getMemberId().equals(senderId))
                .findFirst()
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Sender balance not found"))
                .getNetBalance();

        BigDecimal receiverBalance = balances.stream()
                .filter(balance ->
                        balance.getMemberId().equals(receiverId))
                .findFirst()
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Receiver balance not found"))
                .getNetBalance();

        if (senderBalance.signum() >= 0) {

            throw new BadRequestException(
                    "Sender has no outstanding debt");
        }

        if (receiverBalance.signum() <= 0) {

            throw new BadRequestException(
                    "Receiver has no outstanding credit");
        }

        BigDecimal maximumAmount = senderBalance
                .abs().min(receiverBalance);

        if (amount.signum() <= 0
                || amount.compareTo(maximumAmount) > 0) {

            throw new BadRequestException(
                    "Settlement amount exceeds allowed balance");
        }
    }

    // Retrieve group settlement history
    @Transactional
    public List<SettlementResponse> getSettlements(Long groupId) {

        groupService.requireGroupAccess(groupId);

        return settlementRepository
                .findByGroup_IdOrderByCreatedAtDesc(groupId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Convert entity into response DTO
    private SettlementResponse toResponse(
            Settlement settlement) {

        return new SettlementResponse(
                settlement.getId(),
                settlement.getGroup().getId(),
                settlement.getPaidBy().getId(),
                settlement.getPaidBy().getName(),
                settlement.getPaidTo().getId(),
                settlement.getPaidTo().getName(),
                settlement.getRecordedBy().getId(),
                settlement.getRecordedBy().getName(),
                settlement.getAmount(),
                settlement.getCreatedAt()
        );
    }
}
