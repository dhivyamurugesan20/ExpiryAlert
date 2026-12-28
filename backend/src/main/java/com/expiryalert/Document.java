package com.expiryalert;
import jakarta.persistence.*;
import java.time.*;
import java.time.temporal.ChronoUnit;

@Entity @Table(name="documents")
public class Document {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  public String title, documentNumber, issuer, notes;
  public LocalDate issueDate, expiryDate;
  public int reminderDays;
  public boolean renewal;
  @ManyToOne public Category category;
  @ManyToOne public User owner;

  public long getDaysRemaining() { return ChronoUnit.DAYS.between(LocalDate.now(), expiryDate); }
  // same rule as frontend computeDocumentStatus
  public String getStatus() {
    if (renewal) return "renewal";
    long d = getDaysRemaining();
    return d < 0 ? "expired" : d <= Math.max(reminderDays, 30) ? "expiring" : "valid";
  }
}
