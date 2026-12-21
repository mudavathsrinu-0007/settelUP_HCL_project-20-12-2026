package com.settleup.repository;

import com.settleup.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository
        extends JpaRepository<Expense, Long> {

    // Retrieve group expenses, newest first
    List<Expense> findByGroup_IdOrderByCreatedAtDesc(
            Long groupId);

    // Retrieve expenses paid by a particular group member
    List<Expense> findByGroup_IdAndPaidBy_Id(
            Long groupId, Long memberId);

    boolean existsByGroup_Id(Long groupId);

    boolean existsByPaidBy_Id(Long memberId);
}
