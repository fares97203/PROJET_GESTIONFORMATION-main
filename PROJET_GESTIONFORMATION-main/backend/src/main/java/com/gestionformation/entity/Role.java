package com.gestionformation.entity;

import javax.persistence.*;
import lombok.*;

@Entity
@Table(name = "role")
@Data @NoArgsConstructor @AllArgsConstructor
public class Role {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true)
    private String nom; // simple_utilisateur / responsable / administrateur
}
