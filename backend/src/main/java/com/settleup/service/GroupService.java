package com.settleup.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.settleup.dto.request.AddMemberRequest;
import com.settleup.dto.request.GroupRequest;
import com.settleup.dto.response.GroupResponse;
import com.settleup.dto.response.MemberResponse;
import com.settleup.entity.Expense;
import com.settleup.entity.ExpenseGroup;
import com.settleup.entity.ExpenseSplit;
import com.settleup.entity.GroupMember;
import com.settleup.entity.Member;
import com.settleup.entity.Settlement;
import com.settleup.entity.User;
import com.settleup.exception.BadRequestException;
import com.settleup.exception.DuplicateResourceException;
import com.settleup.exception.ResourceNotFoundException;
import com.settleup.repository.ExpenseRepository;
import com.settleup.repository.ExpenseSplitRepository;
import com.settleup.repository.GroupMemberRepository;
import com.settleup.repository.GroupRepository;
import com.settleup.repository.SettlementRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

@Service
@Transactional
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository memberRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository splitRepository;
    private final SettlementRepository settlementRepository;
    private final MemberService memberService;
    private final EntityManager entityManager;

    public GroupService(
            GroupRepository groupRepository,
            GroupMemberRepository memberRepository,
            ExpenseRepository expenseRepository,
            ExpenseSplitRepository splitRepository,
            SettlementRepository settlementRepository,
            MemberService memberService,
            EntityManager entityManager) {

        this.groupRepository = groupRepository;
        this.memberRepository = memberRepository;
        this.expenseRepository = expenseRepository;
        this.splitRepository = splitRepository;
        this.settlementRepository = settlementRepository;
        this.memberService = memberService;
        this.entityManager = entityManager;
    }

    // Identify the authenticated user
    public User getCurrentUser() {
        return memberService.getCurrentAuthenticatedUser();
    }

    // Retrieve a group by ID
    public ExpenseGroup getGroupEntity(Long groupId) {
        return groupRepository.findById(groupId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Group not found"));
    }

    // Verify that a participant belongs to the group
    public void requireMembership(Long groupId, Long memberId) {
        if (!memberRepository.existsByGroup_IdAndMember_Id(
                groupId, memberId)) {

            throw new AccessDeniedException(
                    "Participant is not a member of this group");
        }
    }

    // Verify current authenticated user belongs to the group
    public ExpenseGroup requireGroupAccess(Long groupId) {
        ExpenseGroup group = getGroupEntity(groupId);
        Member currentMember = memberService.getOrCreateLinkedMember(getCurrentUser());
        requireMembership(groupId, currentMember.getId());
        return group;
    }

    // Lock group during financial modifications
    public ExpenseGroup lockGroupForUpdate(Long groupId) {
        ExpenseGroup group = requireGroupAccess(groupId);
        entityManager.lock(group, LockModeType.PESSIMISTIC_WRITE);
        return group;
    }

    // Create group and automatically add creator's linked member profile
    public GroupResponse createGroup(GroupRequest request) {
        User currentUser = getCurrentUser();
        Member creatorMember = memberService.getOrCreateLinkedMember(currentUser);

        ExpenseGroup group = new ExpenseGroup();
        group.setName(request.getName().trim());
        group.setDescription(request.getDescription());
        group.setCreatedBy(currentUser);

        groupRepository.save(group);

        GroupMember groupMember = new GroupMember();
        groupMember.setGroup(group);
        groupMember.setMember(creatorMember);

        memberRepository.save(groupMember);

        return toResponse(group);
    }

    // Allow any authenticated group member to add a registered participant
    public GroupResponse addMember(
            Long groupId, AddMemberRequest request) {

        ExpenseGroup group = lockGroupForUpdate(groupId);

        Member targetMember;
        if (request.getMemberId() != null) {
            targetMember = memberService.getMemberEntity(request.getMemberId());
        } else if (request.getEmail() != null && !request.getEmail().isBlank()) {
            targetMember = memberService.getMemberByEmail(request.getEmail());
        } else {
            throw new BadRequestException("Member ID or email is required");
        }

        if (memberRepository.existsByGroup_IdAndMember_Id(
                groupId, targetMember.getId())) {

            throw new DuplicateResourceException(
                    "Participant is already a group member");
        }

        GroupMember groupMember = new GroupMember();
        groupMember.setGroup(group);
        groupMember.setMember(targetMember);

        memberRepository.save(groupMember);

        return toResponse(group);
    }

    // Remove a member from the group (creator only, zero balance required, preserves history)
    public GroupResponse removeMember(Long groupId, Long memberId) {
        ExpenseGroup group = lockGroupForUpdate(groupId);
        User currentUser = getCurrentUser();

        if (!group.getCreatedBy().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "Only the group creator can remove group members");
        }

        GroupMember membership = memberRepository
                .findByGroup_IdAndMember_Id(groupId, memberId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member is not in this group"));

        Member target = membership.getMember();
        if (target.getUser() != null
                && target.getUser().getId().equals(group.getCreatedBy().getId())) {
            throw new BadRequestException("Cannot remove the group creator");
        }

        BigDecimal netBalance = calculateMemberNetBalance(groupId, memberId);
        if (netBalance.signum() != 0) {
            throw new BadRequestException(
                    "Cannot remove a member with an outstanding balance");
        }

        memberRepository.delete(membership);
        return toResponse(group);
    }

    // Permanently delete a group (creator only, no outstanding debts or financial history)
    public void deleteGroup(Long groupId) {
        ExpenseGroup group = lockGroupForUpdate(groupId);
        User currentUser = getCurrentUser();

        if (!group.getCreatedBy().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "Only the group creator can delete this group");
        }

        for (GroupMember gm : memberRepository.findByGroup_Id(groupId)) {
            if (calculateMemberNetBalance(groupId, gm.getMember().getId()).signum() != 0) {
                throw new BadRequestException(
                        "Cannot delete group with outstanding debts");
            }
        }

        if (expenseRepository.existsByGroup_Id(groupId)
                || settlementRepository.existsByGroup_Id(groupId)) {
            throw new DuplicateResourceException(
                    "Cannot delete group with existing financial history");
        }

        memberRepository.deleteByGroup_Id(groupId);
        groupRepository.delete(group);
    }

    // Retrieve all groups of the authenticated user's linked member
    @Transactional
    public List<GroupResponse> getMyGroups() {
        Member currentMember = memberService.getOrCreateLinkedMember(getCurrentUser());

        return memberRepository.findByMember_Id(currentMember.getId())
                .stream()
                .map(GroupMember::getGroup)
                .map(this::toResponse)
                .toList();
    }

    // Retrieve individual group details
    @Transactional
    public GroupResponse getGroup(Long groupId) {
        return toResponse(requireGroupAccess(groupId));
    }

    private BigDecimal calculateMemberNetBalance(Long groupId, Long memberId) {
        BigDecimal totalPaid = expenseRepository
                .findByGroup_IdAndPaidBy_Id(groupId, memberId)
                .stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalShare = splitRepository
                .findByExpense_Group_IdAndMember_Id(groupId, memberId)
                .stream()
                .map(ExpenseSplit::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalSettledPaid = settlementRepository
                .findByGroup_IdAndPaidBy_Id(groupId, memberId)
                .stream()
                .map(Settlement::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalSettledReceived = settlementRepository
                .findByGroup_IdAndPaidTo_Id(groupId, memberId)
                .stream()
                .map(Settlement::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return totalPaid
                .subtract(totalShare)
                .add(totalSettledPaid)
                .subtract(totalSettledReceived);
    }

    // Convert entity to response DTO
    private GroupResponse toResponse(ExpenseGroup group) {
        List<MemberResponse> members = memberRepository
                .findByGroup_Id(group.getId())
                .stream()
                .map(GroupMember::getMember)
                .map(MemberResponse::from)
                .toList();

        return new GroupResponse(
                group.getId(),
                group.getName(),
                group.getDescription(),
                group.getCreatedBy().getId(),
                group.getCreatedBy().getName(),
                members,
                group.getCreatedAt()
        );
    }
}
