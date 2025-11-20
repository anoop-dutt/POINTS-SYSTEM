# BGMI Points System

A real-time points tracking system for BGMI (Battlegrounds Mobile India) esports tournaments. Built with Node.js, Express, EJS, Socket.io, and TailwindCSS. Features a dark esports theme with live updates and OBS-friendly layouts.

## 📁 Project Structure

```
.
├── app.js                 # Main server file
├── package.json          # Dependencies and scripts
├── routes/
│   ├── api.js           # API endpoints
│   └── views.js         # View routes
├── controllers/
│   └── teamController.js # Business logic
├── data/
│   ├── teams.json       # Teams data
│   └── match.json       # Match data
├── public/
│   ├── styles.css       # Custom CSS animations
│   └── client.js        # Client-side utilities
└── views/
    ├── home.ejs         # Home page with livestream
    ├── points.ejs       # Points table page
    └── admin.ejs        # Admin panel
```

## 🚀 Installation

1. **Clone or download the project**

2. **Install dependencies:**
   ```bash
   npm install
   ```

## ▶️ Running the Application

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

The server will start on `http://localhost:3000`

## 📍 Available Routes

- **Home Page**: `http://localhost:3000/`
  - Left side: YouTube livestream embed
  - Right side: Live scoreboard with team rankings

- **Points Table**: `http://localhost:3000/points`
  - Full-screen points table showing all teams ranked by total points

- **Admin Panel**: `http://localhost:3000/admin3f4-gjukrd`
  - URL-protected admin panel (no login required)
  - Manage teams, update kills, eliminate teams, end/reset matches

## 🔐 Admin Panel Access

The admin panel is protected by a secret URL: `/admin3f4-gjukrd`

**No login required** - the URL itself acts as the security mechanism. Keep this URL private and share it only with authorized personnel.

## 📊 Match Scoring System

### Placement Points
- **1st Place**: 10 points
- **2nd Place**: 6 points
- **3rd Place**: 5 points
- **4th Place**: 4 points
- **5th Place**: 3 points
- **6th Place**: 2 points
- **7th-8th Place**: 1 point each
- **9th-24th Place**: 0 points

### Scoring Formula
```
Total Points = Placement Points + Kill Points
Kill Points = Number of Kills (1 kill = 1 point)
```

### Placement Calculation
When "END MATCH" is clicked:
1. **Alive teams** get top placements (sorted by kills if multiple alive)
2. **Eliminated teams** get lower placements based on elimination order
3. Last surviving team = 1st place
4. Teams eliminated earlier = lower placements

## 🎮 Admin Features

1. **Add Team**: Add new teams to the tournament
2. **Remove Team**: Delete teams from the tournament
3. **Update Kills**: Increment (+1) or decrement (-1) team kills
4. **Mark Eliminated**: Mark a team as eliminated
5. **END MATCH**: Calculate final placements and points
6. **Reset Match**: Clear all kills, placements, and points

All admin actions broadcast updates to all connected clients via Socket.io in real-time.

## 📺 Using with OBS (Open Broadcaster Software)

### Browser Source Setup

1. **Home Page Overlay**:
   - In OBS, add a **Browser Source**
   - URL: `http://localhost:3000/`
   - Width: `1920`
   - Height: `1080`
   - Custom CSS: Add `.transparent-bg` class or use transparent background option

2. **Points Table Overlay**:
   - Add another **Browser Source**
   - URL: `http://localhost:3000/points`
   - Width: `1920`
   - Height: `1080`

3. **YouTube Livestream**:
   - Update the YouTube embed URL in `views/home.ejs`
   - Replace `YOUR_CHANNEL_ID` with your actual YouTube channel ID
   - Or use a direct video ID: `https://www.youtube.com/embed/VIDEO_ID`

### OBS Settings Recommendations
- **Shutdown source when not visible**: Disabled
- **Refresh browser when scene becomes active**: Enabled
- **Width/Height**: Match your stream resolution
- **FPS**: 30-60 (depending on your setup)

## 🔌 API Endpoints

All API endpoints return JSON responses:

- `GET /api/teams` - Get all teams (sorted by points)
- `POST /api/team/add` - Add a new team
  ```json
  { "name": "Team Name" }
  ```
- `POST /api/team/remove` - Remove a team
  ```json
  { "id": 1 }
  ```
- `POST /api/team/kill` - Update kills
  ```json
  { "id": 1, "change": 1 }  // or -1 to decrease
  ```
- `POST /api/team/eliminate` - Mark team as eliminated
  ```json
  { "id": 1 }
  ```
- `POST /api/team/endmatch` - End match and calculate points
- `POST /api/team/reset` - Reset match data

## 🎨 Theme Features

- **Dark Esports Theme**: Dark background (#0A0A0A) with neon accents
- **Gradient Borders**: Cyan, purple, and pink gradients
- **Glow Effects**: Top 3 teams have special glow animations
- **Pulse Animations**: 1st place has a pulsing glow effect
- **Shimmer Effects**: Hover effects on team cards
- **Responsive Design**: Works on desktop and mobile
- **No Scrollbars**: Fixed-height layouts for OBS overlays

## 🔄 Real-Time Updates

All pages use Socket.io for real-time updates:
- Teams are automatically updated when admin makes changes
- No page refresh required
- Smooth animations on updates

## 📝 Data Storage

- Teams data: Stored in `/data/teams.json`
- Match data: Stored in `/data/match.json`

**Note**: Data is saved to JSON files on every update. Make backups if needed.

## 🛠️ Technology Stack

- **Backend**: Node.js + Express
- **Frontend**: EJS templates + TailwindCSS (CDN)
- **Real-time**: Socket.io
- **Styling**: TailwindCSS + Custom CSS animations
- **Data**: JSON files

## ⚙️ Configuration

### YouTube Livestream
Edit `views/home.ejs` and update the YouTube iframe `src`:
```html
src="https://www.youtube.com/embed/live_stream?channel=YOUR_CHANNEL_ID&autoplay=1&mute=0"
```

Or use a specific video ID:
```html
src="https://www.youtube.com/embed/VIDEO_ID"
```

### Port Configuration
Default port is `3000`. Change in `app.js`:
```javascript
const PORT = process.env.PORT || 3000;
```

Or set via environment variable:
```bash
PORT=8080 npm start
```

## 🐛 Troubleshooting

1. **Socket.io not connecting**: Make sure the server is running and port is accessible
2. **Teams not updating**: Check browser console for errors
3. **YouTube stream not loading**: Verify the channel ID or video ID is correct
4. **OBS overlay not updating**: Enable "Refresh browser when scene becomes active"

## 📄 License

MIT License - feel free to modify and use for your tournaments!

## 🤝 Support

For issues or questions, check the code comments or modify as needed for your specific use case.

---

**Built for BGMI Esports Tournaments** 🎮

