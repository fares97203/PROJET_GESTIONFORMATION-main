package com.gestionformation.security;

import javax.servlet.*;
import javax.servlet.http.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.Collections;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class JwtFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(JwtFilter.class);

    @Autowired
    private JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            try {
                String token = authHeader.substring(7);
                if (jwtUtil.isTokenValid(token)) {
                    String login = jwtUtil.extractLogin(token);
                    String role = jwtUtil.extractRole(token); // "administrateur"

                    if (login != null && role != null) {
                        // Transformer en autorité Spring : "ROLE_ADMINISTRATEUR"
                        String authority = "ROLE_" + role.toUpperCase();
                        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                            login, null,
                            Collections.singletonList(new SimpleGrantedAuthority(authority))
                        );
                        SecurityContextHolder.getContext().setAuthentication(auth);
                        logger.debug("JWT validé pour: {} avec autorité: {}", login, authority);
                    } else {
                        logger.warn("Token JWT manque login ou role");
                    }
                } else {
                    logger.warn("Token JWT invalide");
                }
            } catch (Exception e) {
                logger.error("Erreur traitement JWT: {}", e.getMessage());
            }
        }
        filterChain.doFilter(request, response);
    }
}