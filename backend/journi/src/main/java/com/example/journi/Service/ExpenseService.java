package com.example.journi.service;

import com.example.journi.Model.Expense;
import com.example.journi.Model.Trip;
import com.example.journi.Model.User;
import com.example.journi.Repository.ExpenseRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final TripAccessService tripAccessService;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            TripAccessService tripAccessService
    ) {
        this.expenseRepository = expenseRepository;
        this.tripAccessService = tripAccessService;
    }

    @Transactional(readOnly = true)
    public List<Expense> getByTrip(Long tripId, User user) {
        tripAccessService.requireTrip(tripId, user);
        return expenseRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Expense create(Long tripId, Expense payload, User user) {
        Trip trip = tripAccessService.requireTrip(tripId, user);
        payload.setId(null);
        payload.setTrip(trip);
        return expenseRepository.save(payload);
    }

    @Transactional
    public Expense update(Long id, Expense payload, User user) {
        Expense expense = findExpense(id);
        tripAccessService.requireTrip(expense.getTrip().getId(), user);

        expense.setCategory(payload.getCategory());
        expense.setEstimatedAmount(payload.getEstimatedAmount());
        expense.setActualAmount(payload.getActualAmount());
        expense.setNotes(payload.getNotes());

        return expenseRepository.save(expense);
    }

    @Transactional
    public void delete(Long id, User user) {
        Expense expense = findExpense(id);
        tripAccessService.requireTrip(expense.getTrip().getId(), user);
        expenseRepository.delete(expense);
    }

    private Expense findExpense(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id " + id));
    }
}
