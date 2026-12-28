package com.expiryalert;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity @Table(name="notifications")
public class Notification {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  public Long userId, documentId;
  public String title, dedupeKey;
  @Column(name="is_read") public boolean read;
  public LocalDateTime createdAt = LocalDateTime.now();
}
