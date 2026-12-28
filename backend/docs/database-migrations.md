# Database Migration Guide

## Current Setup
The backend initializes tables automatically using src/main/resources/schema.sql with spring.sql.init.mode=always.

## Limitations in Production
- CREATE TABLE IF NOT EXISTS does not alter existing columns or indexes.
- Concurrent backend replicas can race on startup initialization.

## Recommended Transition to Flyway
1. Add org.flywaydb:flyway-core and org.flywaydb:flyway-mysql to pom.xml.
2. Move initial DDL into src/main/resources/db/migration/V1__init.sql.
3. Add incremental migrations (V2__...sql, V3__...sql) for every schema change.
4. Set spring.sql.init.mode=never and spring.flyway.baseline-on-migrate=true for existing databases.
5. Never edit a migration file after it has been applied in a shared environment.