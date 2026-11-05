package com.example.journi.service;

import com.example.journi.Model.Expense;
import com.example.journi.Model.Trip;
import com.example.journi.Repository.ExpenseRepository;
import com.example.journi.Repository.TripRepository;
import com.example.journi.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final TripRepository tripRepository;

    public ExpenseService(ExpenseRepository expenseRepository, TripRepository tripRepository) {
        this.expenseRepository = expenseRepository;
        this.tripRepository = tripRepository;
    }

    @Transactional(readOnly = true)
    public List<Expense> getByTrip(Long tripId) {
        requireTrip(tripId);
        return expenseRepository.findByTripIdOrderByIdAsc(tripId);
    }

    @Transactional
    public Expense create(Long tripId, Expense payload) {
        Trip trip = requireTrip(tripId);
        payload.setId(null);
        payload.setTrip(trip);
        return expenseRepository.save(payload);
    }

    @Transactional
    public Expense update(Long id, Expense payload) {
        Expense expense = findExpense(id);

        expense.setCategory(payload.getCategory());
        expense.setEstimatedAmount(payload.getEstimatedAmount());
        expense.setActualAmount(payload.getActualAmount());
        expense.setNotes(payload.getNotes());

        return expenseRepository.save(expense);
    }

    @Transactional
    public void delete(Long id) {
        Expense expense = findExpense(id);
        expenseRepository.delete(expense);
    }

    private Expense findExpense(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id " + id));
    }

    private Trip requireTrip(Long tripId) {
        return tripRepository.findById(tripId)
                .orElseThrow(() -> new ResourceNotFoundException("Trip not found with id " + tripId));
    }
}
