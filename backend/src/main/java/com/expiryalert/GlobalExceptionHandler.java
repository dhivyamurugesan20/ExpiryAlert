package com.expiryalert;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
    Map<String, String> fields = ex.getBindingResult().getFieldErrors().stream()
      .collect(Collectors.toMap(
        err -> err.getField(),
        err -> err.getDefaultMessage() != null ? err.getDefaultMessage() : "Invalid value",
        (a, b) -> a,
        LinkedHashMap::new
      ));
    return build(HttpStatus.BAD_REQUEST, "Validation failed", fields);
  }

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<Map<String, Object>> handleStatus(ResponseStatusException ex) {
    HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
    HttpStatus resolved = status != null ? status : HttpStatus.INTERNAL_SERVER_ERROR;
    String message = ex.getReason() != null ? ex.getReason() : resolved.getReasonPhrase();
    return build(resolved, message, null);
  }

  private ResponseEntity<Map<String, Object>> build(HttpStatus status, String message, Object details) {
    Map<String, Object> body = new LinkedHashMap<>();
    body.put("timestamp", Instant.now().toString());
    body.put("status", status.value());
    body.put("error", status.getReasonPhrase());
    body.put("message", message);
    if (details != null) {
      body.put("details", details);
    }
    return ResponseEntity.status(status).body(body);
  }
}