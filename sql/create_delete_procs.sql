USE MusicEventsDb;
GO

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