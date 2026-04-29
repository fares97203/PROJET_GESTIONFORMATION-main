package com.gestionformation.controller;

import com.gestionformation.entity.Employeur;
import com.gestionformation.repository.EmployeurRepository;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/employeurs")
public class EmployeurController {

    @Autowired private EmployeurRepository repo;

    @GetMapping
    public List<Employeur> getAll() { return repo.findAll(); }

    @PostMapping
    public Employeur create(@Valid @RequestBody Employeur e) { return repo.save(e); }

    @PutMapping("/{id}")
    public ResponseEntity<Employeur> update(@PathVariable Integer id, @Valid @RequestBody Employeur e) {
        return repo.findById(id).map(existing -> {
            existing.setNomEmployeur(e.getNomEmployeur());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
