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
  poolPromise = sql.connect(config).then(pool => {
    console.log('Connected to SQL Server');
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

async function insertEvent({ title, date, location, description }) {
  console.log('Inserting event with date:', date);
  const inputs = {
    Title: title,
    EventDate: new Date(date).toISOString(),
    Location: location,
    Description: description
  };
  const result = await executeStoredProcedure('usp_InsertEvent', inputs);
  // usp_InsertEvent should return the new id as an output parameter or in recordset
  if (result && result.recordset && result.recordset[0] && result.recordset[0].Id) {
    return result.recordset[0].Id;
  }
  if (result && result.returnValue) return result.returnValue;
  return null;
}

module.exports = {
  getEvents,
  insertEvent,
  // exposing execute for debugging/advanced uses
  executeStoredProcedure
};
