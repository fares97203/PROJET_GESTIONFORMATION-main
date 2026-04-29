package com.gestionformation.entity;

import javax.persistence.*;
import javax.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "structure")
@Data @NoArgsConstructor @AllArgsConstructor
public class Structure {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Libellé obligatoire")
    @Column(nullable = false)
    private String libelle;
}
