package com.example.journi.Controller;

import com.example.journi.Model.Expense;
import com.example.journi.Model.User;
import com.example.journi.config.CurrentUser;
import com.example.journi.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @GetMapping("/api/trips/{tripId}/expenses")
    public List<Expense> getExpenses(@PathVariable Long tripId, @CurrentUser User user) {
        return expenseService.getByTrip(tripId, user);
    }

    @PostMapping("/api/trips/{tripId}/expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public Expense createExpense(
            @PathVariable Long tripId,
            @Valid @RequestBody Expense expense,
            @CurrentUser User user
    ) {
        return expenseService.create(tripId, expense, user);
    }

    @PutMapping("/api/expenses/{id}")
    public Expense updateExpense(
            @PathVariable Long id,
            @Valid @RequestBody Expense expense,
            @CurrentUser User user
    ) {
        return expenseService.update(id, expense, user);
    }

    @DeleteMapping("/api/expenses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExpense(@PathVariable Long id, @CurrentUser User user) {
        expenseService.delete(id, user);
    }
}
