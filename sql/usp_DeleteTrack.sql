CREATE PROCEDURE usp_DeleteTrack
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Get the file path before deleting
    DECLARE @FilePath NVARCHAR(500);
    SELECT @FilePath = FilePath FROM Tracks WHERE Id = @Id;
    
    -- Delete the record
    DELETE FROM Tracks
    WHERE Id = @Id;
    
    -- Return the file path (for file cleanup) and deleted count
    SELECT @FilePath as FilePath, @@ROWCOUNT as DeletedCount;
END;