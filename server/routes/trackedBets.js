// routes/trackedBets.js
import express from 'express';
import fs from 'fs';

const router = express.Router();

// POST /api/tracked-bets - Save filtered game to JSON
router.post('/', (req, res) => {
  try {
    const betData = req.body;
    
    // Read existing bets or create empty array
    let trackedBets = [];
    try {
      const data = fs.readFileSync('tracked_bets.json', 'utf8');
      trackedBets = JSON.parse(data);
    } catch (error) {
      // File doesn't exist yet, start with empty array
    }
    
    // Add new bet with timestamp
    trackedBets.push({
      ...betData,
      id: Date.now(), // Add unique ID
      timestamp: new Date().toISOString()
    });
    
    // Save back to file
    fs.writeFileSync('tracked_bets.json', JSON.stringify(trackedBets, null, 2));
    
    res.json({ success: true, message: 'Bet saved to tracked_bets.json', betId: Date.now() });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/tracked-bets - Retrieve all tracked bets
router.get('/', (req, res) => {
  try {
    let trackedBets = [];
    try {
      const data = fs.readFileSync('tracked_bets.json', 'utf8');
      trackedBets = JSON.parse(data);
    } catch (error) {
      // File doesn't exist yet, return empty array
    }
    
    res.json({ success: true, data: trackedBets });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;