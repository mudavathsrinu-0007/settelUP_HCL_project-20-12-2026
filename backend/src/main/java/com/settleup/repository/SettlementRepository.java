package com.settleup.repository;

import com.settleup.entity.Settlement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SettlementRepository
        extends JpaRepository<Settlement, Long> {

    // Retrieve settlement history, newest first
    List<Settlement> findByGroup_IdOrderByCreatedAtDesc(
            Long groupId);

    // Retrieve repayments made by a group member
    List<Settlement> findByGroup_IdAndPaidBy_Id(
            Long groupId, Long userId);

    // Retrieve repayments received by a group member
    List<Settlement> findByGroup_IdAndPaidTo_Id(
            Long groupId, Long memberId);

    boolean existsByGroup_Id(Long groupId);

    boolean existsByPaidBy_IdOrPaidTo_Id(Long paidById, Long paidToId);
}
