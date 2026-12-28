package com.expiryalert;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.*;
 
@RestController @RequestMapping("/api/categories")
public class CategoryController {
  private final CategoryRepo repo;
  CategoryController(CategoryRepo r) { repo = r; }
  @GetMapping List<Category> list() { return repo.findAll(); }
  @PostMapping Category create(@Valid @RequestBody Category c) { c.id = null; return repo.save(c); }
  @DeleteMapping("/{id}") void delete(@PathVariable Long id) { repo.deleteById(id); }
}
