#!/bin/bash

# Detect which container is running
if docker ps --format '{{.Names}}' | grep -q "^leetclone-db-dev$"; then
    CONTAINER="leetclone-db-dev"
elif docker ps --format '{{.Names}}' | grep -q "^leetclone-db$"; then
    CONTAINER="leetclone-db"
else
    echo "Error: No database container found."
    exit 1
fi

echo "Wiping all data from $CONTAINER..."
docker exec -it "$CONTAINER" psql -U user -d leetclone -c "
DO \$\$ DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' CASCADE';
    END LOOP;
END \$\$;"

echo "Database cleared successfully."
