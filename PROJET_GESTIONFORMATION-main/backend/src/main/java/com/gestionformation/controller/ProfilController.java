package com.gestionformation.controller;

import com.gestionformation.entity.Profil;
import com.gestionformation.repository.ProfilRepository;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/profils")
public class ProfilController {

    @Autowired private ProfilRepository repo;

    @GetMapping
    public List<Profil> getAll() { return repo.findAll(); }

    @PostMapping
    public Profil create(@Valid @RequestBody Profil p) { return repo.save(p); }

    @PutMapping("/{id}")
    public ResponseEntity<Profil> update(@PathVariable Integer id, @Valid @RequestBody Profil p) {
        return repo.findById(id).map(existing -> {
            existing.setLibelle(p.getLibelle());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
