const fs = require('fs');
const path = require('path');

const TEAMS_FILE = path.join(__dirname, '../data/teams.json');
const MATCH_FILE = path.join(__dirname, '../data/match.json');

// Utility: Read JSON file
function readJSON(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

// Utility: Write JSON file
function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Placement points mapping
const PLACEMENT_POINTS = {
  1: 10,
  2: 6,
  3: 5,
  4: 4,
  5: 3,
  6: 2,
  7: 1,
  8: 1,
  // 9-24: 0 (not in mapping, defaults to 0)
};

function getPlacementPoints(placement) {
  return PLACEMENT_POINTS[placement] || 0;
}

// Get all teams
async function getAllTeams() {
  const teams = readJSON(TEAMS_FILE);
  
  if (!teams || teams.length === 0) {
    return [];
  }
  
  // Create deep copies to avoid mutating original data
  const teamsCopy = teams.map(team => ({ ...team }));
  
  // Separate alive and eliminated teams
  const alive = teamsCopy.filter(t => !t.isEliminated);
  const eliminated = teamsCopy.filter(t => t.isEliminated);
  
  // Sort alive teams: by kills (descending), then by name
  // This determines ranking before placement points are assigned
  alive.sort((a, b) => {
    if (b.kills !== a.kills) {
      return b.kills - a.kills;
    }
    return a.name.localeCompare(b.name);
  });
  
  // Sort eliminated teams: by eliminatedAt (ascending) - first eliminated goes to last position
  // Teams without eliminatedAt (old data) go to the end
  eliminated.sort((a, b) => {
    if (!a.eliminatedAt && !b.eliminatedAt) {
      return 0;
    }
    if (!a.eliminatedAt) return 1; // a goes after b
    if (!b.eliminatedAt) return -1; // b goes after a
    // Both have eliminatedAt - earlier timestamp comes first (will be at end of list)
    return new Date(a.eliminatedAt) - new Date(b.eliminatedAt);
  });
  
  // Combine teams: alive first, then eliminated
  const sortedTeams = [...alive, ...eliminated];
  
  // Calculate placement points and total points based on current position
  sortedTeams.forEach((team, index) => {
    const position = index + 1;
    team.placement = position;
    team.placementPoints = getPlacementPoints(position);
    team.killPoints = team.kills || 0;
    team.totalPoints = team.placementPoints + team.killPoints;
  });
  
  // Now re-sort alive teams by total points (including placement points) for final ranking
  const updatedAlive = sortedTeams.filter(t => !t.isEliminated);
  const updatedEliminated = sortedTeams.filter(t => t.isEliminated);
  
  updatedAlive.sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) {
      return b.totalPoints - a.totalPoints;
    }
    if (b.kills !== a.kills) {
      return b.kills - a.kills;
    }
    return a.name.localeCompare(b.name);
  });
  
  // Re-assign positions after re-sorting by total points
  const finalTeams = [...updatedAlive, ...updatedEliminated];
  finalTeams.forEach((team, index) => {
    const position = index + 1;
    team.placement = position;
    team.placementPoints = getPlacementPoints(position);
    team.killPoints = team.kills || 0;
    team.totalPoints = team.placementPoints + team.killPoints;
  });
  
  return finalTeams;
}

// Add team
async function addTeam(name) {
  const teams = readJSON(TEAMS_FILE);
  const maxId = teams.length > 0 ? Math.max(...teams.map(t => t.id)) : 0;
  const newTeam = {
    id: maxId + 1,
    name: name.trim(),
    kills: 0,
    isEliminated: false,
    placement: null,
    placementPoints: 0,
    killPoints: 0,
    totalPoints: 0,
    eliminatedAt: null
  };
  teams.push(newTeam);
  writeJSON(TEAMS_FILE, teams);
  return newTeam;
}

// Remove team
async function removeTeam(id) {
  const teams = readJSON(TEAMS_FILE);
  const filtered = teams.filter(t => t.id !== parseInt(id));
  writeJSON(TEAMS_FILE, filtered);
  return true;
}

// Update kills
async function updateKills(id, change) {
  const teams = readJSON(TEAMS_FILE);
  const team = teams.find(t => t.id === parseInt(id));
  if (!team) {
    throw new Error('Team not found');
  }
  team.kills = Math.max(0, team.kills + parseInt(change));
  team.killPoints = team.kills;
  // Total points will be recalculated in getAllTeams() based on current position
  writeJSON(TEAMS_FILE, teams);
  return team;
}

// Eliminate team
async function eliminateTeam(id) {
  const teams = readJSON(TEAMS_FILE);
  const team = teams.find(t => t.id === parseInt(id));
  if (!team) {
    throw new Error('Team not found');
  }
  team.isEliminated = true;
  // Track elimination timestamp (only if not already set)
  if (!team.eliminatedAt) {
    team.eliminatedAt = new Date().toISOString();
  }
  writeJSON(TEAMS_FILE, teams);
  return team;
}

// End match - calculate placements and points
async function endMatch() {
  const teams = readJSON(TEAMS_FILE);
  
  // Separate eliminated and alive teams
  const eliminated = teams.filter(t => t.isEliminated);
  const alive = teams.filter(t => !t.isEliminated);
  
  // Count total teams for placement calculation
  const totalTeams = teams.length;
  
  // Assign placements:
  // 1. Alive teams get top placements (sorted by kills if multiple alive)
  alive.sort((a, b) => b.kills - a.kills);
  let currentPlacement = 1;
  alive.forEach(team => {
    team.placement = currentPlacement;
    team.placementPoints = getPlacementPoints(currentPlacement);
    team.killPoints = team.kills;
    team.totalPoints = team.placementPoints + team.killPoints;
    currentPlacement++;
  });
  
  // 2. Eliminated teams get lower placements (sort by elimination order - last eliminated = better placement)
  // For simplicity, we'll assign placements based on reverse elimination order
  // In a real system, you'd track elimination timestamp
  eliminated.forEach(team => {
    if (team.placement === null) {
      team.placement = currentPlacement;
      team.placementPoints = getPlacementPoints(currentPlacement);
      team.killPoints = team.kills;
      team.totalPoints = team.placementPoints + team.killPoints;
      currentPlacement++;
    }
  });
  
  // Update match data
  const matchData = {
    isActive: false,
    endedAt: new Date().toISOString(),
    totalTeams: totalTeams
  };
  writeJSON(MATCH_FILE, matchData);
  writeJSON(TEAMS_FILE, teams);
  
  return getAllTeams();
}

// Reset match
async function resetMatch() {
  const teams = readJSON(TEAMS_FILE);
  teams.forEach(team => {
    team.kills = 0;
    team.isEliminated = false;
    team.placement = null;
    team.placementPoints = 0;
    team.killPoints = 0;
    team.totalPoints = 0;
    team.eliminatedAt = null;
  });
  
  const matchData = {
    isActive: true,
    startedAt: new Date().toISOString()
  };
  
  writeJSON(TEAMS_FILE, teams);
  writeJSON(MATCH_FILE, matchData);
  
  return getAllTeams();
}

module.exports = {
  getAllTeams,
  addTeam,
  removeTeam,
  updateKills,
  eliminateTeam,
  endMatch,
  resetMatch
};

