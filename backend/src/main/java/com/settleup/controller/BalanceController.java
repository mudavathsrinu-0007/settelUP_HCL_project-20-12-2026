package com.settleup.controller;

import com.settleup.dto.response.BalanceResponse;
import com.settleup.dto.response.DebtResponse;
import com.settleup.service.BalanceService;
import com.settleup.service.DebtSimplificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups/{groupId}")
public class BalanceController {

    private final BalanceService balanceService;
    private final DebtSimplificationService debtService;

    public BalanceController(
            BalanceService balanceService,
            DebtSimplificationService debtService) {

        this.balanceService = balanceService;
        this.debtService = debtService;
    }

    // Calculate balances of all group members
    @GetMapping("/balances")
    public ResponseEntity<List<BalanceResponse>> getBalances(
            @PathVariable("groupId") Long groupId) {

        return ResponseEntity.ok(
                balanceService.getBalances(groupId));
    }

    // Retrieve simplified repayment suggestions
    @GetMapping("/debts")
    public ResponseEntity<List<DebtResponse>> getDebts(
            @PathVariable("groupId") Long groupId) {

        return ResponseEntity.ok(
                debtService.getSimplifiedDebts(groupId));
    }
}
