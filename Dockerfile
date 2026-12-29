# Builds the website and the backend into one app, for free hosting on Render.

FROM node:22-alpine AS web
WORKDIR /web
COPY quickcourt-frontend/package*.json ./
RUN npm ci
COPY quickcourt-frontend/ ./
RUN npm run build

FROM eclipse-temurin:21-jdk AS app
WORKDIR /app
COPY quickcourt-backend/ ./
COPY --from=web /web/dist ./src/main/resources/static
RUN sh ./gradlew bootJar --no-daemon

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=app /app/build/libs/quickcourt-0.0.1-SNAPSHOT.jar app.jar
USER 1000
# Small memory settings, to fit the free 512 MB
CMD ["java", "-Xmx256m", "-Xss512k", "-XX:MaxMetaspaceSize=160m", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-jar", "app.jar"]
