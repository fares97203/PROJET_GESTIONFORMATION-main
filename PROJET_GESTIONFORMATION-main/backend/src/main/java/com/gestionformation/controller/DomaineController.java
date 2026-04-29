package com.gestionformation.controller;

import com.gestionformation.entity.Domaine;
import com.gestionformation.repository.DomaineRepository;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/domaines")
public class DomaineController {

    @Autowired private DomaineRepository repo;

    @GetMapping
    public List<Domaine> getAll() { return repo.findAll(); }

    @PostMapping
    public Domaine create(@Valid @RequestBody Domaine d) { 
        Domaine saved = repo.save(d);
        return saved != null ? saved : d;
    }

    @PutMapping("/{id}")
    public ResponseEntity<Domaine> update(@PathVariable Integer id, @Valid @RequestBody Domaine d) {
        return repo.findById(id).map(existing -> {
            existing.setLibelle(d.getLibelle());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
