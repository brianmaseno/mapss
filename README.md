# Wazey - Smart Navigation & Traffic App 🗺️

A modern, Waze-like navigation web application built with Azure Maps that provides real-time traffic information, turn-by-turn navigation, hazard alerts, and 3D map visualization.

![Wazey Preview](preview.png)

## ✨ Features

### 🎯 Core Navigation
- **Real-time Location Tracking** - GPS-based positioning with continuous updates
- **Turn-by-Turn Directions** - Detailed route guidance with distance and time
- **ETA Calculation** - Accurate arrival time estimates considering traffic
- **3D Map View** - Toggle between 2D and immersive 3D perspectives
- **Compass Navigation** - Real-time heading indicator with cardinal directions

### 🚦 Traffic Intelligence
- **Live Traffic Layer** - Real-time traffic flow visualization
- **Traffic Incidents** - Display accidents, road closures, and delays
- **Traffic-Aware Routing** - Routes automatically adjust for traffic conditions
- **Color-Coded Traffic Status** - Green (Good), Yellow (Moderate), Red (Heavy)

### ⚠️ Safety Features
- **Speed Monitoring** - Real-time speed display in km/h
- **Speed Limit Alerts** - Visual warnings when exceeding limits
- **Nearby Hazards Detection** - Shows speed bumps, accidents, and police
- **Distance to Hazards** - Calculates and displays distance to each hazard
- **User Reports** - Report accidents, traffic, police, hazards, speed bumps, and roadwork

### 🎨 Modern UI/UX
- **Waze-Inspired Design** - Familiar and intuitive interface
- **Dark Theme** - Easy on the eyes for day and night driving
- **Floating Panels** - Non-intrusive information displays
- **Smooth Animations** - Fluid transitions and interactions
- **Responsive Design** - Works on desktop, tablet, and mobile devices

### 🔍 Smart Search
- **Fuzzy Search** - Find places even with approximate spelling
- **Auto-Complete Results** - Instant suggestions as you type
- **Place Details** - Full address and location information
- **Quick Destination Selection** - Tap to set destination and calculate route

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Internet connection for map tiles and routing
- Azure Maps account with subscription key

### Installation

1. **Clone or Download** the project files:
   ```bash
   git clone https://github.com/yourusername/wazey.git
   cd wazey
   ```

2. **No build process required!** This is a pure HTML/CSS/JavaScript application.

3. **Open the app**:
   - Simply open `index.html` in your web browser, OR
   - Use a local server (recommended for full functionality):
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```

4. **Access the app**:
   - Open your browser to `http://localhost:8000`

### Azure Maps Configuration

**🔐 Security Setup:**

1. Copy the example config file:
   ```bash
   cp config.example.js config.js
   ```

2. Edit `config.js` and add your Azure Maps credentials:
   ```javascript
   window.AZURE_MAPS_CONFIG = {
       key: 'YOUR_AZURE_MAPS_SUBSCRIPTION_KEY',
       clientId: 'YOUR_CLIENT_ID'
   };
   ```

3. Get your Azure Maps credentials from:
   - [Azure Portal](https://portal.azure.com/)
   - Navigate to your Azure Maps account
   - Copy your subscription key and client ID

**⚠️ Important Security Notes:**
- **NEVER commit `config.js` to version control** - it's already in `.gitignore`
- For production, use environment variables or a secure backend API
- The `config.example.js` file is safe to commit (contains no real credentials)

## 📱 How to Use

### Basic Navigation

1. **Enable Location Access**: Click "Allow" when prompted for location permissions
2. **Search for Destination**: Type an address or place name in the search box
3. **Select Destination**: Click on a search result to calculate the route
4. **View Route Details**: Review distance, ETA, and traffic conditions
5. **Start Navigation**: Click "Start Navigation" to begin turn-by-turn guidance

### Control Buttons

| Button | Function |
|--------|----------|
| 🎯 Location | Center map on your current position |
| 🧊 3D View | Toggle between 2D and 3D map perspectives |
| 🚦 Traffic | Show/hide traffic flow and incidents |
| ⚠️ Report | Report incidents (accidents, police, hazards) |
| ⚙️ Settings | App configuration (coming soon) |

### Speed & Traffic Monitoring

- **Speed Display**: Shows your current speed in the left panel
- **Speed Limit**: Circular indicator shows the current speed limit
  - Green border: Within limit
  - Red border + pulsing: Exceeding limit
- **Traffic Bar**: Displays current traffic conditions and ETA

### Hazards Panel

The bottom-left panel shows nearby hazards:
- **Speed Bumps** - Yellow icon with distance
- **Accidents** - Red icon with details
- **Police** - Blue icon for speed checks
- Distance is automatically calculated from your position

### Reporting Incidents

1. Click the **Report** button (⚠️) in the top-right
2. Select incident type:
   - 🚗 Accident
   - 🚦 Traffic
   - 🛡️ Police
   - ⚠️ Hazard
   - 🛣️ Speed Bump
   - 🏗️ Road Work
3. Incident is added to your current location
4. Other users will see your report (in multi-user setup)

## 🗂️ Project Structure

```
wazey/
│
├── index.html              # Main HTML structure
├── styles.css              # Complete styling and animations
├── app.js                  # Core application logic
├── config.js               # Azure Maps credentials (NOT in git)
├── config.example.js       # Example config template
├── .gitignore              # Files to exclude from git
└── README.md               # This file
```

### Key Files Explained

#### `index.html`
- Navigation header with logo and controls
- Search box with auto-complete
- Speed panel and traffic bar
- Map container
- Route information panel
- Hazards display
- Report incident modal

#### `styles.css`
- Modern dark theme with gradients
- Responsive layout for all screen sizes
- Smooth animations and transitions
- Waze-inspired color scheme
- Floating panel designs

#### `app.js`
- Azure Maps initialization
- Real-time GPS tracking
- Route calculation with traffic
- Search functionality
- Hazard detection and distance calculation
- 3D view and traffic layer controls
- User interaction handlers

## 🔧 Customization

### Change Map Style

Edit the map initialization in `app.js`:

```javascript
map = new atlas.Map('mapContainer', {
    style: 'night',  // Options: 'road', 'satellite', 'night', 'grayscale'
    // ... other options
});
```

### Adjust Speed Units

To change from km/h to mph, modify in `app.js`:

```javascript
currentSpeed = speed ? (speed * 2.237).toFixed(0) : 0; // m/s to mph
```

And update the HTML:

```html
<div class="speed-unit">mph</div>
```

### Customize Colors

Edit CSS variables in `styles.css`:

```css
:root {
    --primary-color: #00d4ff;      /* Main accent color */
    --secondary-color: #6c5ce7;    /* Secondary accent */
    --dark-bg: #1a1a2e;           /* Background */
    --panel-bg: #16213e;          /* Panel background */
    /* ... */
}
```

## 🌐 Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | ✅ Fully Supported |
| Firefox | 88+ | ✅ Fully Supported |
| Safari | 14+ | ✅ Fully Supported |
| Edge | 90+ | ✅ Fully Supported |
| Opera | 76+ | ✅ Fully Supported |

## 📊 Database Integration (Optional)

Currently, hazards are stored in memory. For production use:

### Option 1: Firebase Realtime Database

```javascript
// Initialize Firebase
const firebaseConfig = { /* your config */ };
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Save hazard
function reportIncident(type) {
    const hazardRef = database.ref('hazards');
    hazardRef.push({
        type: type,
        lat: userPosition[1],
        lng: userPosition[0],
        timestamp: Date.now()
    });
}
```

### Option 2: Backend API

```javascript
// Save to your backend
async function reportIncident(type) {
    await fetch('https://your-api.com/hazards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            type: type,
            lat: userPosition[1],
            lng: userPosition[0]
        })
    });
}
```

### Option 3: Azure Cosmos DB

Use Azure Cosmos DB for scalable, globally distributed data storage with Azure Maps integration.

## 🚀 Advanced Features to Add

### Voice Navigation
```javascript
function speakInstruction(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utterance);
}
```

### Offline Maps
Use Service Workers and IndexedDB to cache map tiles for offline use.

### Route Alternatives
Display multiple route options with different trade-offs (fastest, shortest, avoid tolls).

### Social Features
- Friend tracking
- Share ETA with contacts
- Group destination coordination

### Advanced Traffic Prediction
Integrate historical traffic data for better ETA predictions.

## 🐛 Troubleshooting

### Map Not Loading
- Check internet connection
- Verify Azure Maps subscription key is valid
- Check browser console for errors

### Location Not Working
- Ensure HTTPS connection (required for geolocation)
- Check browser location permissions
- Try on a different device

### Search Not Working
- Verify Azure Maps API key has search permissions
- Check network requests in browser DevTools
- Ensure proper API endpoint format

### Performance Issues
- Reduce number of hazards displayed
- Lower map quality in settings
- Clear browser cache

## 📄 License

This project is provided as-is for educational and personal use.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check Azure Maps documentation: https://docs.microsoft.com/azure/azure-maps/
- Review browser console for error messages

## 🎉 Acknowledgments

- **Azure Maps** - Mapping platform and routing services
- **Waze** - UI/UX inspiration
- **Font Awesome** - Icons
- **Open Source Community** - Various libraries and tools

---

**Happy Navigating! 🚗💨**

Built with ❤️ using Azure Maps
#   m a p s s 
 
 