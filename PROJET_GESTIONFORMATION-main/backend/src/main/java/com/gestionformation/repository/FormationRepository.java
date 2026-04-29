package com.gestionformation.repository;
import com.gestionformation.entity.Formation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FormationRepository extends JpaRepository<Formation, Integer> {
    List<Formation> findByAnnee(int annee);

    @Query("SELECT f.domaine.libelle as domaine, COUNT(f) as total FROM Formation f GROUP BY f.domaine.libelle")
    List<Object[]> countByDomaine();

    @Query("SELECT f.annee as annee, COUNT(f) as total FROM Formation f GROUP BY f.annee ORDER BY f.annee")
    List<Object[]> countByAnnee();

    @Query("SELECT f.annee as annee, SUM(f.budget) as totalBudget FROM Formation f GROUP BY f.annee")
    List<Object[]> sumBudgetByAnnee();
    @Query("SELECT f FROM Formation f JOIN f.participants p WHERE p.id = :participantId")
    List<Formation> findByParticipantId(@Param("participantId") Integer participantId);
}
