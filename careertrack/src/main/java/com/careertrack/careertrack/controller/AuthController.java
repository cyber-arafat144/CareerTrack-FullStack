package com.careertrack.careertrack.controller;

import com.careertrack.careertrack.model.User;
import com.careertrack.careertrack.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository userRepo;

    public AuthController(UserRepository userRepo) {
        this.userRepo = userRepo;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userRepo.findByUsername(user.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username already exists!"));
        }
        User saved = userRepo.save(user);
        return ResponseEntity.ok(Map.of("id", saved.getId(), "username", saved.getUsername(), "fullName", saved.getFullName()));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> creds) {
        return userRepo.findByUsername(creds.get("username"))
                .filter(u -> u.getPassword().equals(creds.get("password")))
                .map(u -> ResponseEntity.ok((Object) Map.of("id", u.getId(), "username", u.getUsername(), "fullName", u.getFullName())))
                .orElse(ResponseEntity.status(401).body(Map.of("message", "Invalid username or password!")));
    }
}