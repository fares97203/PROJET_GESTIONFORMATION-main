package com.gestionformation.entity;

import javax.persistence.*;
import javax.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "domaine")
@Data @NoArgsConstructor @AllArgsConstructor
public class Domaine {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Libellé obligatoire")
    @Column(nullable = false, unique = true)
    private String libelle;
}
