package com.expiryalert;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity @Table(name="users")
public class User {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
  public String name, email, role;
  @JsonIgnore public String password;
  public boolean emailAlerts = true;
}
