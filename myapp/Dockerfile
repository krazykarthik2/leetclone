# Build stage
FROM gradle:9.5.0-jdk21 AS build
WORKDIR /home/gradle/src

# Cache dependencies
COPY --chown=gradle:gradle build.gradle settings.gradle ./
RUN gradle build -x test --no-daemon --parallel --max-workers=$(nproc) || true

# Build application
COPY --chown=gradle:gradle . .
RUN gradle build -x test --no-daemon --parallel --max-workers=$(nproc)

# Run stage
FROM eclipse-temurin:21-jre-jammy
EXPOSE 8080
COPY --from=build /home/gradle/src/build/libs/*.jar app.jar

# Install docker client
RUN apt-get update && \
    apt-get install -y ca-certificates curl gnupg && \
    install -m 0755 -d /etc/apt/keyrings && \
    . /etc/os-release && \
    curl -fsSL https://download.docker.com/linux/${ID}/gpg | gpg --dearmor -o /etc/apt/keyrings/docker.gpg && \
    chmod a+r /etc/apt/keyrings/docker.gpg && \
    echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/${ID} ${VERSION_CODENAME} stable" | tee /etc/apt/sources.list.d/docker.list > /dev/null && \
    apt-get update && \
    apt-get install -y docker-ce-cli && \
    rm -rf /var/lib/apt/lists/*

ENTRYPOINT ["java", "-jar", "/app.jar"]
