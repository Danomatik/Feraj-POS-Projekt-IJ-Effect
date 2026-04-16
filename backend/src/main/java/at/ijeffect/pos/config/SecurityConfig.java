package at.ijeffect.pos.config;

import at.ijeffect.pos.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

// Legt fest, welche URLs oeffentlich sind und welche einen Login brauchen.
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CSRF aus: wir nutzen JWT, keine klassische Session.
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                // Keine Server-Session: jeder Request muss seinen Token selbst mitbringen.
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/booking/**").permitAll()    // oeffentliche Buchung
                        .requestMatchers("/api/admin/login").permitAll()   // Login selbst muss offen sein
                        .requestMatchers("/api/admin/**").authenticated()  // Rest vom Admin: Login noetig
                        .anyRequest().permitAll()
                )
                // Unseren JWT-Filter vor den Standard-Passwort-Filter haengen.
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // Passwoerter werden als BCrypt-Hash verglichen, nie im Klartext.
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
