# ExpiryAlert Backend Architecture

`mermaid
flowchart LR
  Client["React Frontend / API Client"] --> Sec["SecurityFilterChain + JWT Filter"]
  Sec --> Auth["AuthController"]
  Sec --> Docs["DocumentController"]
  Sec --> Cats["CategoryController"]
  Sec --> Notes["NotificationController"]
  Auth --> UserRepo["UserRepo"]
  Docs --> DocRepo["DocumentRepo"]
  Docs --> CatRepo["CategoryRepo"]
  Cats --> CatRepo
  Notes --> NoteRepo["NotificationRepo"]
  UserRepo & DocRepo & CatRepo & NoteRepo --> MySQL[("MySQL 8")]
  Job["ReminderJob (@Scheduled)"] --> DocRepo
  Job --> NoteRepo
  Job --> SMTP["Gmail SMTP (optional)"]
`

## Key Components
- **Security (Security.java):** Stateless HS256 JWT filter, BCrypt hashing, CORS config, admin bootstrapper.
- **Controllers:** AuthController, DocumentController, CategoryController, NotificationController.
- **Persistence:** Spring Data JPA repositories backed by MySQL 8 (schema.sql).
- **Scheduler (ReminderJob.java):** Daily 9 AM cron and 30s startup check generating deduplicated notifications and optional emails.