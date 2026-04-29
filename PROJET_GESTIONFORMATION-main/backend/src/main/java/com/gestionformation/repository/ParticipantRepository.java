package com.gestionformation.repository;

import com.gestionformation.entity.Participant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ParticipantRepository extends JpaRepository<Participant, Integer> {

    @Query("SELECT p.profil.libelle, COUNT(p) FROM Participant p GROUP BY p.profil.libelle")
    List<Object[]> countByProfil();
}