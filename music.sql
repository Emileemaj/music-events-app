-- Create Music table
CREATE TABLE Music (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(255) NOT NULL,
    Artist NVARCHAR(255) NOT NULL,
    FilePath NVARCHAR(MAX) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);

GO

-- Create stored procedure for inserting a track
CREATE PROCEDURE usp_InsertTrack
    @Title NVARCHAR(255),
    @Artist NVARCHAR(255),
    @FilePath NVARCHAR(MAX)
AS
BEGIN
    INSERT INTO Music (Title, Artist, FilePath)
    VALUES (@Title, @Artist, @FilePath);
    
    SELECT SCOPE_IDENTITY() as Id;
END

GO

-- Create stored procedure for getting all tracks
CREATE PROCEDURE usp_GetTracks
AS
BEGIN
    SELECT Id, Title, Artist, FilePath, CreatedAt
    FROM Music
    ORDER BY CreatedAt DESC;
END

GO

-- Create stored procedure for getting a single track
CREATE PROCEDURE usp_GetTrackById
    @Id INT
AS
BEGIN
    SELECT Id, Title, Artist, FilePath, CreatedAt
    FROM Music
    WHERE Id = @Id;
END