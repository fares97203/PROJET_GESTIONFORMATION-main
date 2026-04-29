package com.gestionformation.controller;

import com.gestionformation.entity.Formateur;
import com.gestionformation.repository.FormateurRepository;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/formateurs")
public class FormateurController {

    @Autowired private FormateurRepository repo;

    @GetMapping
    public List<Formateur> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Formateur> getById(@PathVariable Integer id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Formateur create(@Valid @RequestBody Formateur f) { return repo.save(f); }

    @PutMapping("/{id}")
    public ResponseEntity<Formateur> update(@PathVariable Integer id, @Valid @RequestBody Formateur f) {
        return repo.findById(id).map(existing -> {
            existing.setNom(f.getNom());
            existing.setPrenom(f.getPrenom());
            existing.setEmail(f.getEmail());
            existing.setTel(f.getTel());
            existing.setType(f.getType());
            existing.setEmployeur(f.getEmployeur());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
