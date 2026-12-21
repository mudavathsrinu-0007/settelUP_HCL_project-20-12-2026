package com.settleup.repository;

import com.settleup.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<Member> findByUser_Id(Long userId);

    List<Member> findByRegisteredBy_IdOrderByCreatedAtDesc(Long registeredById);
}
