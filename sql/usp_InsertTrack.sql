CREATE PROCEDURE usp_InsertTrack
    @Title NVARCHAR(200),
    @Artist NVARCHAR(200),
    @FilePath NVARCHAR(500)
AS
BEGIN
    SET NOCOUNT ON;
    
    INSERT INTO Tracks (Title, Artist, FilePath, DateAdded)
    VALUES (@Title, @Artist, @FilePath, GETDATE());
    
    SELECT SCOPE_IDENTITY() AS Id;
END;