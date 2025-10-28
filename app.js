require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const multer = require('multer');
const repository = require('./myrepository');
const { router: authRouter, authenticateToken } = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(bodyParser.json({limit: '50mb'}));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Auth routes
app.use('/api/auth', authRouter);

// Music routes
app.use('/api/tracks', require('./routes/music'));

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

// API: insert event (protected)
app.post('/api/events', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    const { title, date, location, description } = req.body;
    
    // Validate date
    if (!date) {
      return res.status(400).json({ error: 'Date is required' });
    }
    
    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }
    
    // Get image URL if file was uploaded
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
    
    const insertedId = await repository.insertEvent({ 
      title, 
      date: eventDate.toISOString(), 
      location, 
      description,
      imageUrl 
    });
    
    res.json({ id: insertedId, imageUrl });
  } catch (err) {
    console.error('Error inserting event', err);
    res.status(500).json({ error: err.message || 'Failed to insert event' });
  }
});

// API: delete event (protected)
app.delete('/api/events/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid event ID' });
    }
    
    const success = await repository.deleteEvent(id);
    if (success) {
      res.json({ message: 'Event deleted successfully' });
    } else {
      res.status(404).json({ error: 'Event not found' });
    }
  } catch (err) {
    console.error('Error deleting event:', err);
    // Send more detailed error message in development
    res.status(500).json({ 
      error: 'Failed to delete event',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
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
