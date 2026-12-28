package com.expiryalert;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity @Table(name="categories")
public class Category {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  @NotBlank public String name;
  @Min(1) public int defaultReminderDays = 30;
  public String iconName, color;
}
