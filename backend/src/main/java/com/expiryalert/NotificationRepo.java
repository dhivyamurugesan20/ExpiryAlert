package com.expiryalert;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface NotificationRepo extends JpaRepository<Notification,Long> { List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId); boolean existsByDedupeKey(String key); }
