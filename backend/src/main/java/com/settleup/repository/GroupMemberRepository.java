package com.settleup.repository;

import com.settleup.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GroupMemberRepository
        extends JpaRepository<GroupMember, Long> {

    // Retrieve all members of a group
    List<GroupMember> findByGroup_Id(Long groupId);

    // Retrieve all memberships of a participant
    List<GroupMember> findByMember_Id(Long memberId);

    // Find specific membership record
    Optional<GroupMember> findByGroup_IdAndMember_Id(
            Long groupId, Long memberId);

    // Verify group membership and prevent duplicates
    boolean existsByGroup_IdAndMember_Id(
            Long groupId, Long memberId);

    // Check if participant belongs to any group
    boolean existsByMember_Id(Long memberId);

    // Remove all memberships when deleting a group without financial history
    void deleteByGroup_Id(Long groupId);

    // Count members in a group
    long countByGroup_Id(Long groupId);
}
