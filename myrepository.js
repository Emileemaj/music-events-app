// myrepository.js - uses mssql to execute stored procedures
const sql = require('mssql');
require('dotenv').config();

// Configuration is taken from environment variables. Provide .env or environment:
// DB_USER, DB_PASSWORD, DB_SERVER, DB_DATABASE, DB_PORT (optional), DB_ENCRYPT (true/false)
const config = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourStrong!Passw0rd',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_DATABASE || 'MusicEventsDb',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 1433,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true' || false,
    trustServerCertificate: process.env.DB_TRUST_CERT === 'true' || true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let poolPromise = null;

async function getPool() {
  if (poolPromise) return poolPromise;
  poolPromise = sql.connect(config).then(async pool => {
    console.log('Connected to SQL Server');
    
    // Create the stored procedures if they don't exist
    try {
      await pool.request().query(`
        USE MusicEventsDb;
        
        -- Create GetEvents procedure
        IF OBJECT_ID('dbo.usp_GetEvents') IS NULL
        BEGIN
          EXEC('CREATE PROCEDURE dbo.usp_GetEvents
          AS
          BEGIN
            SET NOCOUNT ON;
            SELECT Id, Title, EventDate, Location, Description, ImageUrl, CreatedAt
            FROM Events
            ORDER BY EventDate DESC;
          END');
          PRINT 'Created usp_GetEvents procedure';
        END
        
        -- Create InsertEvent procedure
        IF OBJECT_ID('dbo.usp_InsertEvent') IS NULL
        BEGIN
          EXEC('CREATE PROCEDURE dbo.usp_InsertEvent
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
          END');
          PRINT 'Created usp_InsertEvent procedure';
        END
        
        -- Create Events delete procedure
        IF OBJECT_ID('dbo.usp_DeleteEvent') IS NULL
        BEGIN
          EXEC('CREATE PROCEDURE dbo.usp_DeleteEvent
            @Id INT
          AS
          BEGIN
            SET NOCOUNT ON;
            DELETE FROM Events WHERE Id = @Id;
            SELECT @@ROWCOUNT as DeletedCount;
          END');
          PRINT 'Created usp_DeleteEvent procedure';
        END
      `);

      // Create or update music-related procedures
      await createMusicProcedures(pool);
    } catch (err) {
      console.error('Error creating stored procedures:', err);
    }
    
    return pool;
  }).catch(err => {
    poolPromise = null;
    console.error('SQL connection failed', err);
    throw err;
  });
  return poolPromise;
}

async function executeStoredProcedure(spName, inputs = {}) {
  const pool = await getPool();
  const request = pool.request();
  for (const [name, value] of Object.entries(inputs)) {
    // attempt to infer type loosely (sql package will try to coerce)
    request.input(name, value);
  }
  const result = await request.execute(spName);
  return result;
}

async function getEvents() {
  const result = await executeStoredProcedure('usp_GetEvents');
  // result.recordset expected
  return result.recordset || [];
}

async function insertEvent({ title, date, location, description, imageUrl }) {
  // Parse and validate the date
  const eventDate = new Date(date);
  if (isNaN(eventDate.getTime())) {
    throw new Error(`Invalid date format: ${date}`);
  }
  
  const inputs = {
    Title: title,
    EventDate: eventDate.toISOString(),
    Location: location,
    Description: description,
    ImageUrl: imageUrl || null
  };
  const result = await executeStoredProcedure('usp_InsertEvent', inputs);
  if (result && result.recordset?.[0]?.Id) {
    return result.recordset[0].Id;
  }
  if (result && result.returnValue) return result.returnValue;
  return null;
}

async function createMusicProcedures(pool) {
  try {
    await pool.request().query(`
      USE MusicEventsDb;
      
      -- Create GetMusic procedure if it doesn't exist
      IF OBJECT_ID('dbo.usp_GetMusic') IS NULL
      BEGIN
        EXEC('CREATE PROCEDURE dbo.usp_GetMusic
          AS
          BEGIN
            SET NOCOUNT ON;
            SELECT Id, Title, Artist, FilePath, CreatedAt
            FROM Music
            ORDER BY CreatedAt DESC;
          END');
      END

      -- Create GetMusicById procedure if it doesn't exist
      IF OBJECT_ID('dbo.usp_GetMusicById') IS NULL
      BEGIN
        EXEC('CREATE PROCEDURE dbo.usp_GetMusicById
          @Id INT
          AS
          BEGIN
            SET NOCOUNT ON;
            SELECT Id, Title, Artist, FilePath, CreatedAt
            FROM Music
            WHERE Id = @Id;
          END');
      END

      -- Create InsertMusic procedure if it doesn't exist
      IF OBJECT_ID('dbo.usp_InsertMusic') IS NULL
      BEGIN
        EXEC('CREATE PROCEDURE dbo.usp_InsertMusic
          @Title NVARCHAR(255),
          @Artist NVARCHAR(255),
          @FilePath NVARCHAR(MAX)
          AS
          BEGIN
            SET NOCOUNT ON;
            INSERT INTO Music (Title, Artist, FilePath)
            VALUES (@Title, @Artist, @FilePath);
            SELECT SCOPE_IDENTITY() as Id;
          END');
      END

      -- Create DeleteMusic procedure if it doesn't exist
      IF OBJECT_ID('dbo.usp_DeleteMusic') IS NULL
      BEGIN
        EXEC('CREATE PROCEDURE dbo.usp_DeleteMusic
          @Id INT
          AS
          BEGIN
            SET NOCOUNT ON;
            -- Get the file path before deleting
            DECLARE @FilePath NVARCHAR(MAX);
            SELECT @FilePath = FilePath FROM Music WHERE Id = @Id;
            
            -- Delete the record
            DELETE FROM Music WHERE Id = @Id;
            
            -- Return both the file path and delete count
            SELECT @FilePath as FilePath, @@ROWCOUNT as DeletedCount;
          END');
      END
    `);
    console.log('Created/Updated music-related stored procedures');
  } catch (err) {
    console.error('Error creating music stored procedures:', err);
  }
}

async function getTracks() {
  try {
    const result = await executeStoredProcedure('usp_GetMusic');
    return result.recordset || [];
  } catch (err) {
    console.error('Error getting music:', err);
    throw err;
  }
}

async function getTrackById(id) {
  try {
    const result = await executeStoredProcedure('usp_GetMusicById', { Id: id });
    return result.recordset?.[0];
  } catch (err) {
    console.error('Error getting music by id:', err);
    throw err;
  }
}

async function insertTrack({ title, artist, filePath, coverImageUrl }) {
  try {
    const inputs = {
      Title: title,
      Artist: artist,
      FilePath: filePath,
      CoverImageUrl: coverImageUrl || null
    };
    const result = await executeStoredProcedure('usp_InsertMusic', inputs);
    if (result && result.recordset?.[0]?.Id) {
      return result.recordset[0].Id;
    }
    return null;
  } catch (err) {
    console.error('Error inserting music:', err);
    throw err;
  }
}

async function deleteEvent(id) {
  try {
    const result = await executeStoredProcedure('usp_DeleteEvent', { Id: id });
    return result.recordset?.[0]?.DeletedCount > 0;
  } catch (err) {
    console.error('Database error while deleting event:', err);
    if (err.message.includes('Could not find stored procedure')) {
      throw new Error('Delete functionality is not set up properly. Please contact administrator.');
    }
    throw err;
  }
}

async function deleteTrack(id) {
  try {
    const result = await executeStoredProcedure('usp_DeleteMusic', { Id: id });
    return {
      filePath: result.recordset?.[0]?.FilePath,
      success: result.recordset?.[0]?.DeletedCount > 0
    };
  } catch (err) {
    console.error('Error deleting music:', err);
    throw err;
  }
}

module.exports = {
  getEvents,
  insertEvent,
  getTracks,
  getTrackById,
  insertTrack,
  deleteEvent,
  deleteTrack,
  executeStoredProcedure
};
