package com.settleup.dto.response;

import com.settleup.entity.Member;

import java.time.LocalDateTime;

public class MemberResponse {

    private final Long id;
    private final String name;
    private final String email;
    private final Long linkedUserId;
    private final boolean guest;
    private final Long registeredById;
    private final LocalDateTime createdAt;

    public MemberResponse(
            Long id,
            String name,
            String email,
            Long linkedUserId,
            boolean guest,
            Long registeredById,
            LocalDateTime createdAt) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.linkedUserId = linkedUserId;
        this.guest = guest;
        this.registeredById = registeredById;
        this.createdAt = createdAt;
    }

    public static MemberResponse from(Member member) {
        return new MemberResponse(
                member.getId(),
                member.getName(),
                member.getEmail(),
                member.getUser() != null ? member.getUser().getId() : null,
                member.isGuest(),
                member.getRegisteredBy() != null ? member.getRegisteredBy().getId() : null,
                member.getCreatedAt()
        );
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public Long getLinkedUserId() {
        return linkedUserId;
    }

    public boolean isGuest() {
        return guest;
    }

    public Long getRegisteredById() {
        return registeredById;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
