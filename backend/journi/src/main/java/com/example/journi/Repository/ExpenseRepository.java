package com.example.journi.Repository;

import com.example.journi.Model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByTripIdOrderByIdAsc(Long tripId);
}
