const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teamController');

// Home page with livestream and scoreboard
router.get('/', (req, res) => {
  res.render('home');
});

// Points page - full screen table
router.get('/points', (req, res) => {
  res.render('points');
});

// Admin panel - protected by URL
router.get('/admin3f4-gjukrd', (req, res) => {
  res.render('admin');
});

module.exports = router;

