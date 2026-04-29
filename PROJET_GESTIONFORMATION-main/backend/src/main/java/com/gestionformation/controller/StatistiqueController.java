package com.gestionformation.controller;

import com.gestionformation.repository.FormationRepository;
import com.gestionformation.repository.ParticipantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/statistiques")
public class StatistiqueController {

    @Autowired private FormationRepository formationRepo;
    @Autowired private ParticipantRepository participantRepo;

    @GetMapping("/par-domaine")
    public List<Map<String, Object>> parDomaine() {
        List<Object[]> results = formationRepo.countByDomaine();
        List<Map<String, Object>> stats = new ArrayList<>();
        for (Object[] row : results) {
            Map<String, Object> map = new HashMap<>();
            map.put("domaine", row[0]);
            map.put("total", row[1]);
            stats.add(map);
        }
        return stats;
    }

    @GetMapping("/par-annee")
    public List<Map<String, Object>> parAnnee() {
        List<Object[]> results = formationRepo.countByAnnee();
        List<Map<String, Object>> stats = new ArrayList<>();
        for (Object[] row : results) {
            Map<String, Object> map = new HashMap<>();
            map.put("annee", row[0]);
            map.put("total", row[1]);
            stats.add(map);
        }
        return stats;
    }

    @GetMapping("/budget-par-annee")
    public List<Map<String, Object>> budgetParAnnee() {
        List<Object[]> results = formationRepo.sumBudgetByAnnee();
        List<Map<String, Object>> stats = new ArrayList<>();
        for (Object[] row : results) {
            Map<String, Object> map = new HashMap<>();
            map.put("annee", row[0]);
            map.put("totalBudget", row[1]);
            stats.add(map);
        }
        return stats;
    }

    @GetMapping("/participants-par-profil")
    public List<Map<String, Object>> participantsParProfil() {
        List<Object[]> results = participantRepo.countByProfil();
        List<Map<String, Object>> stats = new ArrayList<>();
        for (Object[] row : results) {
            Map<String, Object> map = new HashMap<>();
      map.put("profil", row[0] != null ? row[0].toString() : "—");
            map.put("total", ((Number) row[1]).longValue());
            stats.add(map);
        }
        return stats;
    }

    @GetMapping("/resume")
    public Map<String, Object> resume() {
        long totalFormations = formationRepo.count();
        Map<String, Object> result = new HashMap<>();
        result.put("totalFormations", totalFormations);
        return result;
    }
}
