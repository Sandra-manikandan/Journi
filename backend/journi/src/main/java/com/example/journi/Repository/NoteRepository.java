package com.example.journi.Repository;

import com.example.journi.Model.Note;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NoteRepository extends JpaRepository<Note, Long> {
    List<Note> findByTripIdOrderByIdAsc(Long tripId);
}
