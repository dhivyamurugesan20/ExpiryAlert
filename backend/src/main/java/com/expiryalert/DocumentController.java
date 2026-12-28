package com.expiryalert;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api/documents")
public class DocumentController {
  record Input(@NotBlank String title, String documentNumber, @NotNull Long categoryId, String issuer,
    LocalDate issueDate, @NotNull LocalDate expiryDate, @Min(1) Integer reminderDays, String notes, boolean renewal) {}

  private final DocumentRepo docs; private final CategoryRepo categories;
  DocumentController(DocumentRepo d, CategoryRepo c) { docs = d; categories = c; }

  @GetMapping List<Document> list(@AuthenticationPrincipal User me) {
    return me.role.equals("admin") ? docs.findAll() : docs.findByOwnerId(me.id);
  }
  @PostMapping Document create(@AuthenticationPrincipal User me, @Valid @RequestBody Input in) {
    Document d = new Document();
    d.owner = me;
    return save(d, in);
  }
  @PutMapping("/{id}") Document update(@AuthenticationPrincipal User me, @PathVariable Long id, @Valid @RequestBody Input in) {
    return save(owned(me, id), in);
  }
  @DeleteMapping("/{id}") void delete(@AuthenticationPrincipal User me, @PathVariable Long id) {
    docs.delete(owned(me, id));
  }
  private Document owned(User me, Long id) {
    return docs.findById(id).filter(d -> me.role.equals("admin") || d.owner.id.equals(me.id))
      .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }
  private Document save(Document d, Input in) {
    if (in.issueDate() != null && in.expiryDate().isBefore(in.issueDate()))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Expiry date is before issue date");
    d.category = categories.findById(in.categoryId())
      .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown category"));
    d.title = in.title(); d.documentNumber = in.documentNumber(); d.issuer = in.issuer();
    d.issueDate = in.issueDate(); d.expiryDate = in.expiryDate(); d.notes = in.notes(); d.renewal = in.renewal();
    d.reminderDays = in.reminderDays() != null ? in.reminderDays() : d.category.defaultReminderDays;
    return docs.save(d);
  }
}
