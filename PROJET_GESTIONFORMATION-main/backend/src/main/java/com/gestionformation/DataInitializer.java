package com.gestionformation;

import com.gestionformation.entity.*;
import com.gestionformation.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private RoleRepository roleRepo;
    @Autowired private UtilisateurRepository utilisateurRepo;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Créer les rôles s'ils n'existent pas
        if (roleRepo.count() == 0) {
            roleRepo.save(new Role(null, "simple_utilisateur"));
            roleRepo.save(new Role(null, "responsable"));
            roleRepo.save(new Role(null, "administrateur"));
            System.out.println("✅ Rôles créés");
        }

        // Créer l'admin par défaut
        if (!utilisateurRepo.existsByLogin("admin")) {
            Role adminRole = roleRepo.findByNom("administrateur").orElseThrow(() -> new RuntimeException("Role not found"));
            Utilisateur admin = new Utilisateur();
            admin.setLogin("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(adminRole);
            utilisateurRepo.save(admin);
            System.out.println("✅ Admin créé : login=admin / password=admin123");
        }
    }
}