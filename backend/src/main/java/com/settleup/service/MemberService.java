package com.settleup.service;

import com.settleup.dto.request.MemberRequest;
import com.settleup.dto.response.MemberResponse;
import com.settleup.entity.Member;
import com.settleup.entity.User;
import com.settleup.exception.DuplicateResourceException;
import com.settleup.exception.ResourceNotFoundException;
import com.settleup.repository.ExpenseRepository;
import com.settleup.repository.ExpenseSplitRepository;
import com.settleup.repository.GroupMemberRepository;
import com.settleup.repository.MemberRepository;
import com.settleup.repository.SettlementRepository;
import com.settleup.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@Transactional
public class MemberService {

    private final MemberRepository memberRepository;
    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final SettlementRepository settlementRepository;

    public MemberService(
            MemberRepository memberRepository,
            UserRepository userRepository,
            GroupMemberRepository groupMemberRepository,
            ExpenseRepository expenseRepository,
            ExpenseSplitRepository expenseSplitRepository,
            SettlementRepository settlementRepository) {

        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.expenseRepository = expenseRepository;
        this.expenseSplitRepository = expenseSplitRepository;
        this.settlementRepository = settlementRepository;
    }

    public User getCurrentAuthenticatedUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    /**
     * Register a new expense participant without creating a login account or password.
     * Does not auto-link to any existing User account without verified ownership.
     */
    public MemberResponse registerMember(MemberRequest request) {
        User currentUser = getCurrentAuthenticatedUser();
        String normalizedEmail = normalizeEmail(request.getEmail());

        if (memberRepository.existsByEmail(normalizedEmail)) {
            throw new DuplicateResourceException(
                    "Member with this email already exists");
        }

        Member member = new Member();
        member.setName(request.getName().trim());
        member.setEmail(normalizedEmail);
        member.setRegisteredBy(currentUser);
        member.setUser(null);

        return MemberResponse.from(memberRepository.save(member));
    }

    /**
     * Return participants registered by the current user along with their own linked profile.
     * Avoids exposing an unrestricted directory of other users' personal emails.
     */
    @Transactional
    public List<MemberResponse> getMyMembers() {
        User currentUser = getCurrentAuthenticatedUser();
        Map<Long, Member> visible = new LinkedHashMap<>();

        Member self = getOrCreateLinkedMember(currentUser);
        visible.put(self.getId(), self);

        for (Member registered : memberRepository
                .findByRegisteredBy_IdOrderByCreatedAtDesc(currentUser.getId())) {
            visible.put(registered.getId(), registered);
        }

        List<MemberResponse> result = new ArrayList<>();
        for (Member member : visible.values()) {
            result.add(MemberResponse.from(member));
        }
        return result;
    }

    /**
     * Exact-email lookup for finding a registered participant to add to a group.
     */
    @Transactional(readOnly = true)
    public MemberResponse findByExactEmail(String email) {
        String normalized = normalizeEmail(email);
        Member member = memberRepository.findByEmail(normalized)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member not found"));
        return MemberResponse.from(member);
    }

    /**
     * Ensure an authenticated User has a linked Member profile for group participation.
     */
    public Member getOrCreateLinkedMember(User user) {
        return memberRepository.findByUser_Id(user.getId())
                .orElseGet(() -> {
                    String normalizedEmail = normalizeEmail(user.getEmail());
                    if (memberRepository.existsByEmail(normalizedEmail)) {
                        throw new DuplicateResourceException(
                                "A guest participant with your email already exists");
                    }
                    Member member = new Member();
                    member.setName(user.getName());
                    member.setEmail(normalizedEmail);
                    member.setUser(user);
                    member.setRegisteredBy(user);
                    return memberRepository.save(member);
                });
    }

    @Transactional(readOnly = true)
    public Member getMemberEntity(Long memberId) {
        return memberRepository.findById(memberId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member not found"));
    }

    @Transactional(readOnly = true)
    public Member getMemberByEmail(String email) {
        return memberRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() ->
                        new ResourceNotFoundException("Member not found"));
    }

    /**
     * Permanently delete a registered participant only when owned by current user
     * and free of account links, group memberships, or financial references.
     */
    public void deleteMember(Long memberId) {
        User currentUser = getCurrentAuthenticatedUser();
        Member member = getMemberEntity(memberId);

        if (member.getRegisteredBy() == null
                || !member.getRegisteredBy().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException(
                    "Only the user who registered this participant can delete them");
        }

        if (member.getUser() != null) {
            throw new DuplicateResourceException(
                    "Cannot delete a participant linked to a user account");
        }

        if (groupMemberRepository.existsByMember_Id(memberId)) {
            throw new DuplicateResourceException(
                    "Cannot delete a participant who belongs to one or more groups");
        }

        if (expenseRepository.existsByPaidBy_Id(memberId)
                || expenseSplitRepository.existsByMember_Id(memberId)
                || settlementRepository.existsByPaidBy_IdOrPaidTo_Id(memberId, memberId)) {
            throw new DuplicateResourceException(
                    "Cannot delete a participant with existing financial records");
        }

        memberRepository.delete(member);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
