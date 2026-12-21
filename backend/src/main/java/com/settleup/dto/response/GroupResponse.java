package com.settleup.dto.response;

import java.time.LocalDateTime;
import java.util.List;

public class GroupResponse {

    private final Long id;
    private final String name;
    private final String description;
    private final Long createdById;
    private final String createdByName;
    private final List<MemberResponse> members;
    private final LocalDateTime createdAt;

    public GroupResponse(
            Long id,
            String name,
            String description,
            Long createdById,
            String createdByName,
            List<MemberResponse> members,
            LocalDateTime createdAt) {

        this.id = id;
        this.name = name;
        this.description = description;
        this.createdById = createdById;
        this.createdByName = createdByName;
        this.members = members;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public Long getCreatedById() {
        return createdById;
    }

    public String getCreatedByName() {
        return createdByName;
    }

    public List<MemberResponse> getMembers() {
        return members;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
