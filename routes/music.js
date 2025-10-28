const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const repository = require('../myrepository');
const { authenticateToken } = require('./auth');

const router = express.Router();

// Configure multer for music file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let dir;
    if (file.fieldname === 'audioFile') {
      dir = path.join(__dirname, '..', 'public/uploads/music');
    } else if (file.fieldname === 'coverImage') {
      dir = path.join(__dirname, '..', 'public/uploads');
    } else {
      dir = path.join(__dirname, '..', 'public/uploads');
    }
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'audioFile') {
      const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/mp3'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only MP3 and WAV files are allowed.'));
      }
    } else if (file.fieldname === 'coverImage') {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid image type. Only JPEG, PNG, and GIF are allowed.'));
      }
    } else {
      cb(null, true);
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

// Get all tracks
router.get('/', async (req, res) => {
  try {
    const tracks = await repository.getTracks();
    res.json(tracks);
  } catch (error) {
    console.error('Error getting tracks:', error);
    res.status(500).json({ error: 'Failed to get tracks' });
  }
});

// Stream a track
router.get('/:id/stream', async (req, res) => {
  try {
    const track = await repository.getTrackById(parseInt(req.params.id));
    if (!track) {
      return res.status(404).json({ error: 'Track not found' });
    }

    const filePath = path.join(__dirname, '..', 'public', track.FilePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Audio file not found' });
    }

    const stat = fs.statSync(filePath);
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(filePath, { start, end });
      const headers = {
        'Content-Range': 'bytes ' + start + '-' + end + '/' + stat.size,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': 'audio/mpeg'
      };
      res.writeHead(206, headers);
      file.pipe(res);
    } else {
      let contentType = 'audio/mpeg';
      if (filePath.endsWith('.wav')) {
        contentType = 'audio/wav';
      } else if (filePath.endsWith('.mp3')) {
        contentType = 'audio/mpeg';
      }
      
      const headers = {
        'Content-Length': stat.size,
        'Content-Type': contentType
      };
      res.writeHead(200, headers);
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    console.error('Error streaming track:', error);
    res.status(500).json({ error: 'Failed to stream track' });
  }
});

// Upload a new track (protected)
router.post('/', authenticateToken, upload.fields([
  { name: 'audioFile', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 }
]), async (req, res) => {
  try {
    if (!req.files || !req.files.audioFile) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const { title, artist } = req.body;
    if (!title || !artist) {
      return res.status(400).json({ error: 'Title and artist are required' });
    }

    const audioFile = req.files.audioFile[0];
    const coverImage = req.files.coverImage ? req.files.coverImage[0] : null;

    const relativeAudioPath = audioFile.path.replace(/^.*[\\\/]public[\\\/]/, '');
    const relativeCoverPath = coverImage ? coverImage.path.replace(/^.*[\\\/]public[\\\/]/, '') : null;
    
    const trackId = await repository.insertTrack({
      title,
      artist,
      filePath: relativeAudioPath,
      coverImageUrl: relativeCoverPath ? `/${relativeCoverPath}` : null
    });

    if (!trackId) {
      return res.status(500).json({ error: 'Failed to insert track' });
    }

    res.status(201).json({ 
      id: trackId,
      coverImageUrl: relativeCoverPath ? `/${relativeCoverPath}` : null
    });
  } catch (error) {
    console.error('Error uploading track:', error);
    res.status(500).json({ error: 'Failed to upload track' });
  }
});

// Delete a track (protected)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid track ID' });
    }

    const result = await repository.deleteTrack(id);
    if (result.success) {
      // Delete the associated file if it exists
      if (result.filePath) {
        const fullPath = path.join(__dirname, '..', 'public', result.filePath);
        if (fs.existsSync(fullPath)) {
          try {
            fs.unlinkSync(fullPath);
          } catch (fileErr) {
            console.error('Error deleting file:', fileErr);
            // Continue even if file deletion fails
          }
        }
      }
      res.json({ message: 'Track deleted successfully' });
    } else {
      res.status(404).json({ error: 'Track not found' });
    }
  } catch (error) {
    console.error('Error deleting track:', error);
    res.status(500).json({ 
      error: 'Failed to delete track', 
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;