const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');

// Get all teams
router.get('/teams', async (req, res) => {
  try {
    const teams = await teamController.getAllTeams();
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add team
router.post('/team/add', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Team name is required' });
    }
    const team = await teamController.addTeam(name);
    const io = req.app.get('io');
    io.emit('teamsUpdated', await teamController.getAllTeams());
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove team
router.post('/team/remove', async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: 'Team ID is required' });
    }
    await teamController.removeTeam(id);
    const io = req.app.get('io');
    io.emit('teamsUpdated', await teamController.getAllTeams());
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update kills
router.post('/team/kill', async (req, res) => {
  try {
    const { id, change } = req.body;
    if (!id || change === undefined) {
      return res.status(400).json({ error: 'Team ID and change are required' });
    }
    const team = await teamController.updateKills(id, change);
    const io = req.app.get('io');
    io.emit('teamsUpdated', await teamController.getAllTeams());
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Eliminate team
router.post('/team/eliminate', async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ error: 'Team ID is required' });
    }
    const team = await teamController.eliminateTeam(id);
    const io = req.app.get('io');
    io.emit('teamsUpdated', await teamController.getAllTeams());
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// End match
router.post('/team/endmatch', async (req, res) => {
  try {
    const teams = await teamController.endMatch();
    const io = req.app.get('io');
    io.emit('teamsUpdated', teams);
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset match
router.post('/team/reset', async (req, res) => {
  try {
    const teams = await teamController.resetMatch();
    const io = req.app.get('io');
    io.emit('teamsUpdated', teams);
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

