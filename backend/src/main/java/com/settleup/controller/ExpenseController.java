package com.settleup.controller;

import com.settleup.dto.request.ExpenseRequest;
import com.settleup.dto.response.ExpenseResponse;
import com.settleup.service.ExpenseService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups/{groupId}/expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    // Create expense and calculate member shares
    @PostMapping
    public ResponseEntity<ExpenseResponse> createExpense(
            @PathVariable("groupId") Long groupId,
            @Valid @RequestBody ExpenseRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(expenseService.createExpense(
                        groupId, request));
    }

    // Retrieve group expense history
    @GetMapping
    public ResponseEntity<List<ExpenseResponse>> getExpenses(
            @PathVariable("groupId") Long groupId) {

        return ResponseEntity.ok(
                expenseService.getExpenses(groupId));
    }
}
