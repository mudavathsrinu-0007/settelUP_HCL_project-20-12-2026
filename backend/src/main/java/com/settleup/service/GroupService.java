package com.settleup.service;

import com.settleup.dto.request.GroupRequest;
import com.settleup.dto.request.AddMemberRequest;
import com.settleup.dto.response.GroupResponse;
import com.settleup.dto.response.UserResponse;
import com.settleup.entity.*;
import com.settleup.repository.*;
import com.settleup.exception.*;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

@Service
@Transactional
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;

    public GroupService(
            GroupRepository groupRepository,
            GroupMemberRepository memberRepository,
            UserRepository userRepository,
            EntityManager entityManager) {

        this.groupRepository = groupRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
        this.entityManager = entityManager;
    }

    // Identify the authenticated user
    public User getCurrentUser() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    // Retrieve a group by ID
    public ExpenseGroup getGroupEntity(Long groupId) {

        return groupRepository.findById(groupId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Group not found"));
    }

    // Verify that a user belongs to the group
    public void requireMembership(Long groupId, Long userId) {

        if (!memberRepository.existsByGroup_IdAndUser_Id(
                groupId, userId)) {

            throw new AccessDeniedException(
                    "User is not a member of this group");
        }
    }

    // Verify current user access
    public ExpenseGroup requireGroupAccess(Long groupId) {

        ExpenseGroup group = getGroupEntity(groupId);

        requireMembership(groupId, getCurrentUser().getId());

        return group;
    }

    // Lock group during financial modifications
    public ExpenseGroup lockGroupForUpdate(Long groupId) {

        ExpenseGroup group = requireGroupAccess(groupId);

        entityManager.lock(group, LockModeType.PESSIMISTIC_WRITE);

        return group;
    }

    // Create group and automatically add creator as member
    public GroupResponse createGroup(GroupRequest request) {

        User currentUser = getCurrentUser();

        ExpenseGroup group = new ExpenseGroup();
        group.setName(request.getName().trim());
        group.setDescription(request.getDescription());
        group.setCreatedBy(currentUser);

        groupRepository.save(group);

        GroupMember member = new GroupMember();
        member.setGroup(group);
        member.setUser(currentUser);

        memberRepository.save(member);

        return toResponse(group);
    }

    // Add an existing registered user
    public GroupResponse addMember(
            Long groupId, AddMemberRequest request) {

        ExpenseGroup group = lockGroupForUpdate(groupId);
        User currentUser = getCurrentUser();

        if (!group.getCreatedBy().getId()
                .equals(currentUser.getId())) {

            throw new AccessDeniedException(
                    "Only the group creator can add members");
        }

        User user = userRepository.findByEmail(
                        request.getEmail().trim())
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        if (memberRepository.existsByGroup_IdAndUser_Id(
                groupId, user.getId())) {

            throw new DuplicateResourceException(
                    "User is already a group member");
        }

        GroupMember member = new GroupMember();
        member.setGroup(group);
        member.setUser(user);

        memberRepository.save(member);

        return toResponse(group);
    }

    // Retrieve all groups of the authenticated user
    @Transactional(readOnly = true)
    public List<GroupResponse> getMyGroups() {

        Long userId = getCurrentUser().getId();

        return memberRepository.findByUser_Id(userId)
                .stream()
                .map(GroupMember::getGroup)
                .map(this::toResponse)
                .toList();
    }

    // Retrieve individual group details
    @Transactional(readOnly = true)
    public GroupResponse getGroup(Long groupId) {

        return toResponse(requireGroupAccess(groupId));
    }

    // Convert entity to response DTO
    private GroupResponse toResponse(ExpenseGroup group) {

        List<UserResponse> members = memberRepository
                .findByGroup_Id(group.getId())
                .stream()
                .map(GroupMember::getUser)
                .map(UserResponse::from)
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
