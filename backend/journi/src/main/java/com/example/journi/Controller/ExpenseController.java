package com.example.journi.Controller;

import com.example.journi.Model.Expense;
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
    public List<Expense> getExpenses(@PathVariable Long tripId) {
        return expenseService.getByTrip(tripId);
    }

    @PostMapping("/api/trips/{tripId}/expenses")
    @ResponseStatus(HttpStatus.CREATED)
    public Expense createExpense(@PathVariable Long tripId, @Valid @RequestBody Expense expense) {
        return expenseService.create(tripId, expense);
    }

    @PutMapping("/api/expenses/{id}")
    public Expense updateExpense(@PathVariable Long id, @Valid @RequestBody Expense expense) {
        return expenseService.update(id, expense);
    }

    @DeleteMapping("/api/expenses/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExpense(@PathVariable Long id) {
        expenseService.delete(id);
    }
}
