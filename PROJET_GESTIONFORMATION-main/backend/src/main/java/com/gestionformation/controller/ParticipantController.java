package com.gestionformation.controller;

import com.gestionformation.entity.Formation;
import com.gestionformation.entity.Participant;
import com.gestionformation.repository.FormationRepository;
import com.gestionformation.repository.ParticipantRepository;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/participants")
public class ParticipantController {

    @Autowired 
    private ParticipantRepository repo;

    @Autowired 
    private FormationRepository formationRepository;

    // NEW ENDPOINT – get all formations for a specific participant
    @GetMapping("/{id}/formations")
    public ResponseEntity<?> getParticipantFormations(@PathVariable Integer id) {
        if (!repo.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Participant non trouvé");
        }
        List<Formation> formations = formationRepository.findByParticipantId(id);
        return ResponseEntity.ok(formations);
    }

    @GetMapping
    public List<Participant> getAll() { 
        return repo.findAll(); 
    }

    @GetMapping("/{id}")
    public ResponseEntity<Participant> getById(@PathVariable Integer id) {
        return repo.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Participant create(@Valid @RequestBody Participant p) { 
        return repo.save(p); 
    }

    @PutMapping("/{id}")
    public ResponseEntity<Participant> update(@PathVariable Integer id, @Valid @RequestBody Participant p) {
        return repo.findById(id).map(existing -> {
            existing.setNom(p.getNom());
            existing.setPrenom(p.getPrenom());
            existing.setEmail(p.getEmail());
            existing.setTel(p.getTel());
            existing.setStructure(p.getStructure());
            existing.setProfil(p.getProfil());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        if (!repo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}