package com.expiryalert;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*; 
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api")
public class AuthController {
  record Register(@NotBlank String name, @Email @NotBlank String email, @Size(min=8, max=72) String password) {}
  record Login(@NotBlank String email, @NotBlank String password) {}
  record Session(String token, User user) {}
  record Role(@Pattern(regexp="individual|hr|admin") @NotNull String role) {}

  private final UserRepo users; private final PasswordEncoder enc; private final Security security;
  AuthController(UserRepo u, PasswordEncoder e, Security s) { users = u; enc = e; security = s; }

  @PostMapping("/auth/register")
  Session register(@Valid @RequestBody Register r) {
    String email = r.email().trim().toLowerCase();
    if (users.findByEmail(email).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
    User u = new User();
    u.name = r.name().trim(); u.email = email; u.password = enc.encode(r.password()); u.role = "individual";
    users.save(u);
    return new Session(security.token(u), u);
  }
  @PostMapping("/auth/login")
  Session login(@Valid @RequestBody Login r) {
    User u = users.findByEmail(r.email().trim().toLowerCase())
      .filter(x -> enc.matches(r.password(), x.password))
      .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
    return new Session(security.token(u), u); 
  }
  @GetMapping("/users") List<User> all() { return users.findAll(); }
  @PutMapping("/users/{id}/role")
  User role(@PathVariable Long id, @Valid @RequestBody Role r) {
    User u = users.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    u.role = r.role();
    return users.save(u);
  }
}
