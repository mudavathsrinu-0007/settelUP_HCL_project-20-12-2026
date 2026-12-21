package com.settleup.repository;

import com.settleup.entity.ExpenseSplit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseSplitRepository
        extends JpaRepository<ExpenseSplit, Long> {

    // Retrieve all shares of an expense
    List<ExpenseSplit> findByExpense_Id(Long expenseId);

    // Retrieve all expense shares within a group
    List<ExpenseSplit> findByExpense_Group_Id(Long groupId);

    // Retrieve shares assigned to a particular group member
    List<ExpenseSplit> findByExpense_Group_IdAndMember_Id(
            Long groupId, Long memberId);

    boolean existsByMember_Id(Long memberId);
}
