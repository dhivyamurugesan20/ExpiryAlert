package com.expiryalert;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api/notifications")
public class NotificationController {
  private final NotificationRepo repo;
  NotificationController(NotificationRepo r) { repo = r; }
  @GetMapping List<Notification> list(@AuthenticationPrincipal User me) { return repo.findByUserIdOrderByCreatedAtDesc(me.id); }
  @PutMapping("/{id}/read") Notification read(@AuthenticationPrincipal User me, @PathVariable Long id) {
    Notification n = repo.findById(id).filter(x -> x.userId.equals(me.id))
      .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    n.read = true;
    return repo.save(n);
  }
}
