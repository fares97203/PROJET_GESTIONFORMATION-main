package com.gestionformation.entity;

import javax.persistence.*;
import javax.validation.constraints.NotBlank;
import lombok.*;

@Entity
@Table(name = "employeur")
@Data @NoArgsConstructor @AllArgsConstructor
public class Employeur {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @NotBlank(message = "Nom obligatoire")
    @Column(nullable = false)
    private String nomEmployeur;
}
