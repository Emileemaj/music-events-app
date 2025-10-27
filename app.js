require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const repository = require('./myrepository');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// simple hello world endpoint
// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Test DB connection
    await repository.executeStoredProcedure('usp_GetEvents');
    res.json({ status: 'healthy', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'unhealthy', database: 'disconnected', error: err.message });
  }
});

app.get('/', (req, res) => {
  res.send('Hello World');
});

// API: get events
app.get('/api/events', async (req, res) => {
  try {
    const events = await repository.getEvents();
    res.json(events);
  } catch (err) {
    console.error('Error getting events', err);
    res.status(500).json({ error: 'Failed to get events' });
  }
});

// API: insert event
app.post('/api/events', async (req, res) => {
  try {
    const { title, date, location, description } = req.body;
    const insertedId = await repository.insertEvent({ title, date, location, description });
    res.json({ id: insertedId });
  } catch (err) {
    console.error('Error inserting event', err);
    res.status(500).json({ error: 'Failed to insert event' });
  }
});

// fallback to static index if present
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'public', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) res.status(404).end();
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
