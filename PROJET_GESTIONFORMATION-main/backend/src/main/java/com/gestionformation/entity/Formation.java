package com.gestionformation.entity;

import javax.persistence.*;
import javax.validation.constraints.*;
import lombok.*;
import java.util.*;

@Entity
@Table(name = "formation")
@Data @NoArgsConstructor @AllArgsConstructor
public class Formation {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Titre obligatoire")
    private String titre;

    @Min(value = 2000, message = "Année invalide")
    private int annee;

    @Min(value = 1, message = "Durée minimale 1 jour")
    private int duree;

    @Min(value = 0, message = "Budget ne peut pas être négatif")
    private double budget;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_domaine")
    private Domaine domaine;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_formateur")
    private Formateur formateur;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "formation_participant",
        joinColumns = @JoinColumn(name = "formation_id"),
        inverseJoinColumns = @JoinColumn(name = "participant_id")
    )
    private List<Participant> participants = new ArrayList<>();
}
