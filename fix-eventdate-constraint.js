// Script to fix EventDate constraint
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

async function fixConstraint() {
  try {
    const pool = await sql.connect(config);
    console.log('Connected to SQL Server');
    
    // Drop the problematic CHECK constraint
    await pool.request().query(`
      USE MusicEventsDb;
      
      -- Check if constraint exists and drop it
      IF EXISTS (SELECT * FROM sys.check_constraints WHERE name = 'CK_Events_EventDate')
      BEGIN
        ALTER TABLE Events DROP CONSTRAINT CK_Events_EventDate;
        PRINT 'Dropped CK_Events_EventDate constraint';
      END
      
      -- Recreate stored procedure without date validation
      IF OBJECT_ID('dbo.usp_InsertEvent') IS NOT NULL
        DROP PROCEDURE dbo.usp_InsertEvent;
      
      EXEC('
      CREATE PROCEDURE usp_InsertEvent
        @Title NVARCHAR(255),
        @EventDate DATETIME,
        @Location NVARCHAR(255) = NULL,
        @Description NVARCHAR(MAX) = NULL,
        @ImageUrl NVARCHAR(MAX) = NULL
      AS
      BEGIN
        SET NOCOUNT ON;
        
        INSERT INTO Events (Title, EventDate, Location, Description, ImageUrl)
        VALUES (@Title, @EventDate, @Location, @Description, @ImageUrl);
        
        SELECT SCOPE_IDENTITY() AS Id;
      END
      ');
      
      PRINT 'Recreated usp_InsertEvent procedure';
    `);
    
    console.log('Successfully fixed EventDate constraint and stored procedure');
    
    await pool.close();
    process.exit(0);
  } catch (err) {
    console.error('Error fixing constraint:', err);
    process.exit(1);
  }
}

fixConstraint();
