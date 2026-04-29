package com.gestionformation.controller;

import com.gestionformation.entity.*;
import com.gestionformation.repository.*;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/formations")
public class FormationController {

    @Autowired private FormationRepository repo;
    @Autowired private ParticipantRepository participantRepo;

    @GetMapping
    public List<Formation> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Formation> getById(@PathVariable Integer id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Formation create(@Valid @RequestBody Formation f) { return repo.save(f); }

    @PutMapping("/{id}")
    public ResponseEntity<Formation> update(@PathVariable Integer id, @Valid @RequestBody Formation f) {
        return repo.findById(id).map(existing -> {
            existing.setTitre(f.getTitre());
            existing.setAnnee(f.getAnnee());
            existing.setDuree(f.getDuree());
            existing.setBudget(f.getBudget());
            existing.setDomaine(f.getDomaine());
            existing.setFormateur(f.getFormateur());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/participants")
    public ResponseEntity<Formation> updateParticipants(@PathVariable Integer id,
                                                         @RequestBody List<Integer> participantIds) {
        return repo.findById(id).map(formation -> {
            List<Participant> participants = participantRepo.findAllById(participantIds);
            formation.setParticipants(participants);
            return ResponseEntity.ok(repo.save(formation));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
