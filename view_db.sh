#!/bin/bash

# Detect which container is running
if docker ps --format '{{.Names}}' | grep -q "^leetclone-db-dev$"; then
    CONTAINER="leetclone-db-dev"
elif docker ps --format '{{.Names}}' | grep -q "^leetclone-db$"; then
    CONTAINER="leetclone-db"
else
    echo "Error: No database container found (checked leetclone-db-dev and leetclone-db)."
    exit 1
fi

# Clear screen for a clean view
clear
echo "Connecting to database in container: $CONTAINER..."
docker exec -it "$CONTAINER" psql -U user -d leetclone
