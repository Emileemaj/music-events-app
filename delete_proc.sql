USE MusicEventsDb;
GO

-- Drop the procedure if it exists
IF OBJECT_ID('dbo.usp_DeleteEvent') IS NOT NULL
BEGIN
    DROP PROCEDURE dbo.usp_DeleteEvent;
END
GO

-- Create the delete procedure
CREATE PROCEDURE dbo.usp_DeleteEvent
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    DELETE FROM Events
    WHERE Id = @Id;
    
    SELECT @@ROWCOUNT as DeletedCount;
END
GO