package com.expiryalert;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface DocumentRepo extends JpaRepository<Document,Long> { List<Document> findByOwnerId(Long ownerId); }
