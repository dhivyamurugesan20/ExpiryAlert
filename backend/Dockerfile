# Stage 1: Build JAR with Maven
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -DskipTests package

# Stage 2: Minimal runtime image
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd --system --create-home expiryalert
COPY --from=build /app/target/backend-1.0.0.jar app.jar
USER expiryalert
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]