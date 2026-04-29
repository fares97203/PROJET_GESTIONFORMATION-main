package com.gestionformation.security;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtFilter jwtFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf().disable()
            .cors().configurationSource(corsConfigurationSource()).and()
            .sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS).and()
            .authorizeRequests()
                .antMatchers("/api/auth/**", "/auth/**").permitAll()
                .antMatchers("/api/statistiques/**", "/statistiques/**").hasAnyRole("RESPONSABLE", "ADMINISTRATEUR")
                // GET autorisé pour tous les utilisateurs authentifiés
                .antMatchers(HttpMethod.GET, "/api/domaines/**", "/domaines/**",
                             "/api/structures/**", "/structures/**",
                             "/api/profils/**", "/profils/**").authenticated()
                // POST, PUT, DELETE réservés à l'administrateur
                .antMatchers(HttpMethod.POST, "/api/domaines/**", "/domaines/**",
                             "/api/structures/**", "/structures/**",
                             "/api/profils/**", "/profils/**").hasRole("ADMINISTRATEUR")
                .antMatchers(HttpMethod.PUT, "/api/domaines/**", "/domaines/**",
                             "/api/structures/**", "/structures/**",
                             "/api/profils/**", "/profils/**").hasRole("ADMINISTRATEUR")
                .antMatchers(HttpMethod.DELETE, "/api/domaines/**", "/domaines/**",
                             "/api/structures/**", "/structures/**",
                             "/api/profils/**", "/profils/**").hasRole("ADMINISTRATEUR")
                .antMatchers("/api/utilisateurs/**", "/utilisateurs/**").hasRole("ADMINISTRATEUR")
                .anyRequest().authenticated().and()
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(java.util.Arrays.asList("http://localhost:3000", "http://localhost:3001"));
        config.setAllowedMethods(java.util.Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(java.util.Arrays.asList("*"));
        config.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}