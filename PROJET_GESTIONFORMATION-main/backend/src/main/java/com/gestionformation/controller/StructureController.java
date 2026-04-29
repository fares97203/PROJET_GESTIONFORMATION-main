package com.gestionformation.controller;

import com.gestionformation.entity.Structure;
import com.gestionformation.repository.StructureRepository;
import javax.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/structures")
public class StructureController {

    @Autowired private StructureRepository repo;

    @GetMapping
    public List<Structure> getAll() { return repo.findAll(); }

    @PostMapping
    public Structure create(@Valid @RequestBody Structure s) { return repo.save(s); }

    @PutMapping("/{id}")
    public ResponseEntity<Structure> update(@PathVariable Integer id, @Valid @RequestBody Structure s) {
        return repo.findById(id).map(existing -> {
            existing.setLibelle(s.getLibelle());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Integer id) {
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
