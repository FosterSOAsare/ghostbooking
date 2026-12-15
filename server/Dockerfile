FROM maven:3-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src/main src/main
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -Dmaven.test.skip=true

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/server-*.jar app.jar
USER nobody
EXPOSE 8080
CMD ["sh", "-c", "export JWT_SECRET=\"${JWT_SECRET:-$(head -c 32 /dev/urandom | base64)}\"; exec java -jar app.jar"]
