package com.settleup.repository;

import com.settleup.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupMemberRepository
        extends JpaRepository<GroupMember, Long> {

    // Retrieve all members of a group
    List<GroupMember> findByGroup_Id(Long groupId);

    // Retrieve all memberships of a user
    List<GroupMember> findByUser_Id(Long userId);

    // Verify group membership and prevent duplicates
    boolean existsByGroup_IdAndUser_Id(
            Long groupId, Long userId);

    // Count members in a group
    long countByGroup_Id(Long groupId);
}
