package com.gestionformation.entity;

import javax.persistence.*;
import javax.validation.constraints.*;
import lombok.*;

@Entity
@Table(name = "formateur")
@Data @NoArgsConstructor @AllArgsConstructor
public class Formateur {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Nom obligatoire")
    private String nom;

    @NotBlank(message = "Prénom obligatoire")
    private String prenom;

    @Email(message = "Email invalide")
    private String email;

    private String tel;

    @NotBlank(message = "Type obligatoire")
    private String type; // interne / externe

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_employeur")
    private Employeur employeur;
}
