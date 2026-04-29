package com.gestionformation.controller;

import com.gestionformation.entity.*;
import com.gestionformation.repository.*;
import com.gestionformation.security.JwtUtil;
import javax.validation.Valid;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired private UtilisateurRepository utilisateurRepo;
    @Autowired private RoleRepository roleRepo;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        return utilisateurRepo.findByLogin(req.getLogin())
            .filter(u -> passwordEncoder.matches(req.getPassword(), u.getPassword()))
            .map(u -> {
                String token = jwtUtil.generateToken(u.getLogin(), u.getRole().getNom());
                Map<String, String> response = new HashMap<>();
                response.put("token", token);
                response.put("role", u.getRole().getNom());
                response.put("login", u.getLogin());
                return ResponseEntity.ok(response);
            })
            .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(new HashMap<String, String>() {{
                    put("message", "Login ou mot de passe incorrect");
                }}));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (utilisateurRepo.existsByLogin(req.getLogin())) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Login déjà utilisé");
            return ResponseEntity.badRequest().body(errorResponse);
        }
        Role role = roleRepo.findByNom(req.getRole())
            .orElseThrow(() -> new RuntimeException("Rôle introuvable"));
        Utilisateur u = new Utilisateur();
        u.setLogin(req.getLogin());
        u.setPassword(passwordEncoder.encode(req.getPassword()));
        u.setRole(role);
        utilisateurRepo.save(u);
        Map<String, String> successResponse = new HashMap<>();
        successResponse.put("message", "Utilisateur créé avec succès");
        return ResponseEntity.ok(successResponse);
    }

    @Data
    static class LoginRequest {
        private String login;
        private String password;
    }

    @Data
    static class RegisterRequest {
        private String login;
        private String password;
        private String role;
    }
}
