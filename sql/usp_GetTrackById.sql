CREATE PROCEDURE usp_GetTrackById
    @Id INT
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT Id, Title, Artist, FilePath, DateAdded
    FROM Tracks
    WHERE Id = @Id;
END;