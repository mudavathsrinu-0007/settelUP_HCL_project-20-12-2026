package com.settleup.controller;

import com.settleup.dto.request.SettlementRequest;
import com.settleup.dto.response.SettlementResponse;
import com.settleup.service.SettlementService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups/{groupId}/settlements")
public class SettlementController {

    private final SettlementService settlementService;

    public SettlementController(
            SettlementService settlementService) {

        this.settlementService = settlementService;
    }

    // Record a repayment between group members
    @PostMapping
    public ResponseEntity<SettlementResponse> createSettlement(
            @PathVariable("groupId") Long groupId,
            @Valid @RequestBody SettlementRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(settlementService.createSettlement(
                        groupId, request));
    }

    // Retrieve settlement history
    @GetMapping
    public ResponseEntity<List<SettlementResponse>> getSettlements(
            @PathVariable("groupId") Long groupId) {

        return ResponseEntity.ok(
                settlementService.getSettlements(groupId));
    }
}
