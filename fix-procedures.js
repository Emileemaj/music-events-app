// Script to drop and recreate stored procedures
const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourStrong!Passw0rd',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_DATABASE || 'MusicEventsDb',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 1433,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true' || false,
    trustServerCertificate: process.env.DB_TRUST_CERT === 'true' || true
  }
};

async function fixProcedures() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to SQL Server');
    
    // Drop existing procedures
    await pool.request().query(`
      USE MusicEventsDb;
      
      IF OBJECT_ID('dbo.usp_GetEvents') IS NOT NULL
        DROP PROCEDURE dbo.usp_GetEvents;
      
      IF OBJECT_ID('dbo.usp_InsertEvent') IS NOT NULL
        DROP PROCEDURE dbo.usp_InsertEvent;
      
      IF OBJECT_ID('dbo.usp_DeleteEvent') IS NOT NULL
        DROP PROCEDURE dbo.usp_DeleteEvent;
    `);
    console.log('Dropped existing procedures');
    
    // Add ImageUrl column if it doesn't exist
    await pool.request().query(`
      USE MusicEventsDb;
      
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Events') AND name = 'ImageUrl')
      BEGIN
        ALTER TABLE Events ADD ImageUrl NVARCHAR(MAX) NULL;
        PRINT 'Added ImageUrl column to Events table';
      END
      
      IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Music') AND name = 'CoverImageUrl')
      BEGIN
        ALTER TABLE Music ADD CoverImageUrl NVARCHAR(MAX) NULL;
        PRINT 'Added CoverImageUrl column to Music table';
      END
    `);
    console.log('Ensured ImageUrl and CoverImageUrl columns exist');
    
    // Create GetEvents procedure
    await pool.request().query(`
      CREATE PROCEDURE dbo.usp_GetEvents
      AS
      BEGIN
        SET NOCOUNT ON;
        SELECT Id, Title, EventDate, Location, Description, ImageUrl, CreatedAt
        FROM Events
        ORDER BY EventDate DESC;
      END
    `);
    console.log('Created usp_GetEvents');
    
    // Create InsertEvent procedure
    await pool.request().query(`
      CREATE PROCEDURE dbo.usp_InsertEvent
        @Title NVARCHAR(255),
        @EventDate DATETIME,
        @Location NVARCHAR(255),
        @Description NVARCHAR(MAX),
        @ImageUrl NVARCHAR(MAX)
      AS
      BEGIN
        SET NOCOUNT ON;
        INSERT INTO Events (Title, EventDate, Location, Description, ImageUrl)
        VALUES (@Title, @EventDate, @Location, @Description, @ImageUrl);
        SELECT SCOPE_IDENTITY() as Id;
      END
    `);
    console.log('Created usp_InsertEvent');
    
    // Create DeleteEvent procedure
    await pool.request().query(`
      CREATE PROCEDURE dbo.usp_DeleteEvent
        @Id INT
      AS
      BEGIN
        SET NOCOUNT ON;
        DELETE FROM Events WHERE Id = @Id;
        SELECT @@ROWCOUNT as DeletedCount;
      END
    `);
    console.log('Created usp_DeleteEvent');
    
    // Drop and recreate music procedures
    await pool.request().query(`
      IF OBJECT_ID('dbo.usp_GetMusic') IS NOT NULL
        DROP PROCEDURE dbo.usp_GetMusic;
      
      IF OBJECT_ID('dbo.usp_GetMusicById') IS NOT NULL
        DROP PROCEDURE dbo.usp_GetMusicById;
      
      IF OBJECT_ID('dbo.usp_InsertMusic') IS NOT NULL
        DROP PROCEDURE dbo.usp_InsertMusic;
      
      IF OBJECT_ID('dbo.usp_DeleteMusic') IS NOT NULL
        DROP PROCEDURE dbo.usp_DeleteMusic;
    `);
    console.log('Dropped existing music procedures');
    
    // Create GetMusic procedure
    await pool.request().query(`
      CREATE PROCEDURE dbo.usp_GetMusic
      AS
      BEGIN
        SET NOCOUNT ON;
        SELECT Id, Title, Artist, FilePath, CoverImageUrl, CreatedAt
        FROM Music
        ORDER BY CreatedAt DESC;
      END
    `);
    console.log('Created usp_GetMusic');
    
    // Create GetMusicById procedure
    await pool.request().query(`
      CREATE PROCEDURE dbo.usp_GetMusicById
        @Id INT
      AS
      BEGIN
        SET NOCOUNT ON;
        SELECT Id, Title, Artist, FilePath, CoverImageUrl, CreatedAt
        FROM Music
        WHERE Id = @Id;
      END
    `);
    console.log('Created usp_GetMusicById');
    
    // Create InsertMusic procedure
    await pool.request().query(`
      CREATE PROCEDURE dbo.usp_InsertMusic
        @Title NVARCHAR(255),
        @Artist NVARCHAR(255),
        @FilePath NVARCHAR(MAX),
        @CoverImageUrl NVARCHAR(MAX)
      AS
      BEGIN
        SET NOCOUNT ON;
        INSERT INTO Music (Title, Artist, FilePath, CoverImageUrl)
        VALUES (@Title, @Artist, @FilePath, @CoverImageUrl);
        SELECT SCOPE_IDENTITY() as Id;
      END
    `);
    console.log('Created usp_InsertMusic');
    
    // Create DeleteMusic procedure
    await pool.request().query(`
      CREATE PROCEDURE dbo.usp_DeleteMusic
        @Id INT
      AS
      BEGIN
        SET NOCOUNT ON;
        DECLARE @FilePath NVARCHAR(MAX);
        
        SELECT @FilePath = FilePath FROM Music WHERE Id = @Id;
        DELETE FROM Music WHERE Id = @Id;
        
        SELECT @FilePath as FilePath, @@ROWCOUNT as DeletedCount;
      END
    `);
    console.log('Created usp_DeleteMusic');
    
    console.log('\nAll procedures created successfully!');
    await pool.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

fixProcedures();
