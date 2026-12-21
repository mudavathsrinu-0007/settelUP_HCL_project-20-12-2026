package com.settleup.controller;

import com.settleup.dto.request.MemberRequest;
import com.settleup.dto.response.MemberResponse;
import com.settleup.service.MemberService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/members")
public class MemberController {

    private final MemberService memberService;

    public MemberController(MemberService memberService) {
        this.memberService = memberService;
    }

    // Register a new expense participant (name + email, no password/login)
    @PostMapping
    public ResponseEntity<MemberResponse> registerMember(
            @Valid @RequestBody MemberRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(memberService.registerMember(request));
    }

    // List participants registered by the authenticated user (plus own linked profile)
    @GetMapping
    public ResponseEntity<List<MemberResponse>> getMyMembers() {
        return ResponseEntity.ok(memberService.getMyMembers());
    }

    // Exact-email search for registered participants
    @GetMapping("/search")
    public ResponseEntity<MemberResponse> findByEmail(
            @RequestParam("email") String email) {

        return ResponseEntity.ok(memberService.findByExactEmail(email));
    }

    // Delete a registered participant (owner only, no links/memberships/history)
    @DeleteMapping("/{memberId}")
    public ResponseEntity<Void> deleteMember(
            @PathVariable("memberId") Long memberId) {

        memberService.deleteMember(memberId);
        return ResponseEntity.noContent().build();
    }
}
