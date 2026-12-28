package com.expiryalert;
import org.slf4j.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class ReminderJob {
  private static final Logger log = LoggerFactory.getLogger(ReminderJob.class);
  private final DocumentRepo docs; private final NotificationRepo notes; private final JavaMailSender mail;
  @Value("${app.mail.enabled}") boolean mailEnabled;
  ReminderJob(DocumentRepo d, NotificationRepo n, JavaMailSender m) { docs = d; notes = n; mail = m; }

  // every day 9 AM, and 30s after startup so you can test it
  @Scheduled(cron = "0 0 9 * * *")
  @Scheduled(initialDelay = 30_000, fixedDelay = Long.MAX_VALUE)
  public synchronized void run() {
    for (Document d : docs.findAll()) {
      long days = d.getDaysRemaining();
      if (days > d.reminderDays) continue;
      String stage = days < 0 ? "expired" : "expiring";
      String key = d.id + ":" + d.expiryDate + ":" + stage;
      if (notes.existsByDedupeKey(key)) continue;
      Notification n = new Notification();
      n.userId = d.owner.id; n.documentId = d.id; n.dedupeKey = key;
      n.title = d.title + (days < 0 ? " has expired" : " expires in " + days + " days");
      notes.save(n);
      if (mailEnabled && d.owner.emailAlerts) {
        try {
          SimpleMailMessage msg = new SimpleMailMessage();
          msg.setTo(d.owner.email); msg.setSubject("ExpiryAlert: " + n.title);
          msg.setText(n.title + " (" + d.expiryDate + ")");
          mail.send(msg);
        } catch (Exception e) { log.warn("Mail failed for notification {}", n.id, e); }
      }
    }
  }
}
