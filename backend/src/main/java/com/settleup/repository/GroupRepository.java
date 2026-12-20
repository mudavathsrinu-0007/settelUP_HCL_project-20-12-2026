package com.settleup.repository;

import com.settleup.entity.ExpenseGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupRepository
        extends JpaRepository<ExpenseGroup, Long> {

    // Retrieve groups created by a particular user
    List<ExpenseGroup> findByCreatedBy_Id(Long userId);
}
