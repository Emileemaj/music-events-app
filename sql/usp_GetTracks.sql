CREATE PROCEDURE usp_GetTracks
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT Id, Title, Artist, FilePath, DateAdded
    FROM Tracks
    ORDER BY DateAdded DESC;
END;