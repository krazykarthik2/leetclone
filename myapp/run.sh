#!/bin/bash
echo "Starting Spring Boot with hot reload..."
cd "$(dirname "$0")"
./gradlew bootRun
