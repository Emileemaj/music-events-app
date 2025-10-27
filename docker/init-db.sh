#!/bin/bash
set -e

# Wait for SQL Server to be ready
sleep 30s

# Run the SQL script
/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "$SA_PASSWORD" -d master -i /docker-entrypoint-initdb.d/musicevents.sql

# Verify database was created
/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P "$SA_PASSWORD" -d master -Q "SELECT name FROM sys.databases WHERE name = 'MusicEventsDb'"