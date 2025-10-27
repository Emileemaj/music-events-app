-- musicevents.sql
-- Creates MusicEventsDb, Events table, and stored procedures to insert and get events
SET NOCOUNT ON;

IF DB_ID('MusicEventsDb') IS NULL
BEGIN
    CREATE DATABASE MusicEventsDb;
END
GO

USE MusicEventsDb;
GO

IF OBJECT_ID('dbo.Events', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Events (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Title NVARCHAR(200) NOT NULL,
        EventDate DATETIME2 NOT NULL,
        Location NVARCHAR(200) NULL,
        Description NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 DEFAULT SYSUTCDATETIME()
    );
END
GO

-- Stored Procedure: Insert Event
IF OBJECT_ID('dbo.usp_InsertEvent', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_InsertEvent;
GO

CREATE PROCEDURE dbo.usp_InsertEvent
    @Title NVARCHAR(200),
    @EventDate DATETIME2,
    @Location NVARCHAR(200) = NULL,
    @Description NVARCHAR(MAX) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    INSERT INTO dbo.Events (Title, EventDate, Location, Description)
    VALUES (@Title, @EventDate, @Location, @Description);

    SELECT SCOPE_IDENTITY() AS Id;
END
GO

-- Stored Procedure: Get Events (all)
IF OBJECT_ID('dbo.usp_GetEvents', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_GetEvents;
GO

CREATE PROCEDURE dbo.usp_GetEvents
AS
BEGIN
    SET NOCOUNT ON;
    SELECT Id, Title, EventDate, Location, Description, CreatedAt
    FROM dbo.Events
    ORDER BY EventDate DESC;
END
GO

-- Delete Event Stored Procedure
IF OBJECT_ID('dbo.usp_DeleteEvent', 'P') IS NOT NULL
    DROP PROCEDURE dbo.usp_DeleteEvent;
GO

CREATE PROCEDURE dbo.usp_DeleteEvent
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    DELETE FROM dbo.Events
    WHERE Id = @Id;
    
    SELECT @@ROWCOUNT as DeletedCount;
END
GO
