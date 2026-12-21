package com.settleup.controller;

import com.settleup.dto.request.GroupRequest;
import com.settleup.dto.request.AddMemberRequest;
import com.settleup.dto.response.GroupResponse;
import com.settleup.service.GroupService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups")
public class GroupController {

    private final GroupService groupService;

    public GroupController(GroupService groupService) {
        this.groupService = groupService;
    }

    // Create a new expense group
    @PostMapping
    public ResponseEntity<GroupResponse> createGroup(
            @Valid @RequestBody GroupRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(groupService.createGroup(request));
    }

    // Retrieve authenticated user's groups
    @GetMapping
    public ResponseEntity<List<GroupResponse>> getMyGroups() {

        return ResponseEntity.ok(
                groupService.getMyGroups());
    }

    // Retrieve individual group details
    @GetMapping("/{groupId}")
    public ResponseEntity<GroupResponse> getGroup(
            @PathVariable("groupId") Long groupId) {

        return ResponseEntity.ok(
                groupService.getGroup(groupId));
    }

    // Add a registered user to the group
    @PostMapping("/{groupId}/members")
    public ResponseEntity<GroupResponse> addMember(
            @PathVariable("groupId") Long groupId,
            @Valid @RequestBody AddMemberRequest request) {

        return ResponseEntity.ok(
                groupService.addMember(groupId, request));
    }

    // Remove a member from the group (creator only, zero balance required)
    @DeleteMapping("/{groupId}/members/{memberId}")
    public ResponseEntity<GroupResponse> removeMember(
            @PathVariable("groupId") Long groupId,
            @PathVariable("memberId") Long memberId) {

        return ResponseEntity.ok(
                groupService.removeMember(groupId, memberId));
    }

    // Delete a group (creator only, no financial history)
    @DeleteMapping("/{groupId}")
    public ResponseEntity<Void> deleteGroup(
            @PathVariable("groupId") Long groupId) {

        groupService.deleteGroup(groupId);
        return ResponseEntity.noContent().build();
    }
}
