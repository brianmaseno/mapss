// Azure Maps Configuration
// IMPORTANT: In production, store these in environment variables or a secure backend
const AZURE_MAPS_KEY = window.AZURE_MAPS_CONFIG?.key || 'YOUR_AZURE_MAPS_KEY_HERE';
const CLIENT_ID = window.AZURE_MAPS_CONFIG?.clientId || 'YOUR_CLIENT_ID_HERE';

// Global Variables
let map;
let userPosition = null;
let currentRoute = null;
let watchId = null;
let currentSpeed = 0;
let currentHeading = 0;
let is3DView = false;
let isTrafficVisible = true;
let datasource;
let routeDatasource;
let userMarker;
let searchService;
let trafficFlowLayer;
let trafficIncidentLayer;
let mapReady = false;

// Hazards Database (simulated - in production, use a real database)
const hazardsDatabase = [
    { id: 1, type: 'speedbump', name: 'Speed Bump', lat: null, lng: null, description: 'Ahead on route' },
    { id: 2, type: 'accident', name: 'Accident', lat: null, lng: null, description: 'Minor collision' },
    { id: 3, type: 'police', name: 'Police', lat: null, lng: null, description: 'Speed check' }
];

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    setupEventListeners();
    startLocationTracking();
});

// Initialize Azure Maps
function initMap() {
    map = new atlas.Map('mapContainer', {
        center: [-0.1278, 51.5074], // Default to London
        zoom: 15,
        pitch: 0,
        bearing: 0,
        style: 'night',
        view: 'Auto',
        authOptions: {
            authType: 'subscriptionKey',
            subscriptionKey: AZURE_MAPS_KEY
        }
    });

    map.events.add('ready', () => {
        // Add traffic layers with options
        trafficFlowLayer = new atlas.layer.TrafficFlowLayer({
            visible: true
        });
        trafficIncidentLayer = new atlas.layer.TrafficIncidentLayer({
            visible: true
        });
        map.layers.add(trafficFlowLayer);
        map.layers.add(trafficIncidentLayer);

        // Initialize data sources
        datasource = new atlas.source.DataSource();
        map.sources.add(datasource);

        routeDatasource = new atlas.source.DataSource();
        map.sources.add(routeDatasource);

        // Add route line layer
        map.layers.add(new atlas.layer.LineLayer(routeDatasource, null, {
            strokeColor: ['get', 'color'],
            strokeWidth: 6,
            lineJoin: 'round',
            lineCap: 'round'
        }));

        // Add hazard symbols layer
        map.layers.add(new atlas.layer.SymbolLayer(datasource, null, {
            iconOptions: {
                image: ['get', 'icon'],
                allowOverlap: true,
                ignorePlacement: true,
                size: 0.8
            }
        }));

        // Initialize search service
        searchService = new atlas.service.SearchURL(atlas.service.MapsURL.newPipeline(
            new atlas.service.SubscriptionKeyCredential(AZURE_MAPS_KEY)
        ));

        mapReady = true;
        hideLoading();
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    const clearSearch = document.getElementById('clearSearch');
    const searchResults = document.getElementById('searchResults');

    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        if (query.length > 2) {
            performSearch(query);
        } else {
            searchResults.classList.remove('active');
        }
    });

    clearSearch.addEventListener('click', () => {
        searchInput.value = '';
        searchResults.classList.remove('active');
    });

    // Location button
    document.getElementById('locationBtn').addEventListener('click', centerOnUserLocation);

    // 3D toggle
    document.getElementById('toggle3D').addEventListener('click', toggle3DView);

    // Traffic toggle
    document.getElementById('toggleTraffic').addEventListener('click', toggleTraffic);

    // Report button
    document.getElementById('reportBtn').addEventListener('click', () => {
        document.getElementById('reportModal').classList.add('active');
    });

    // Close modal
    document.getElementById('closeModal').addEventListener('click', () => {
        document.getElementById('reportModal').classList.remove('active');
    });

    // Report options
    document.querySelectorAll('.report-option').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = e.currentTarget.dataset.type;
            reportIncident(type);
        });
    });

    // Close route
    document.getElementById('closeRoute').addEventListener('click', clearRoute);

    // Start navigation
    document.getElementById('startNav').addEventListener('click', startNavigation);
}

// Location Tracking
function startLocationTracking() {
    if ('geolocation' in navigator) {
        watchId = navigator.geolocation.watchPosition(
            updateUserPosition,
            handleLocationError,
            {
                enableHighAccuracy: true,
                maximumAge: 1000,
                timeout: 5000
            }
        );
    } else {
        alert('Geolocation is not supported by your browser');
    }
}

function updateUserPosition(position) {
    const { latitude, longitude, speed, heading } = position.coords;
    
    userPosition = [longitude, latitude];
    currentSpeed = speed ? (speed * 3.6).toFixed(0) : 0; // Convert m/s to km/h
    currentHeading = heading || 0;

    // Update speed display
    document.getElementById('speedValue').textContent = currentSpeed;

    // Update compass
    updateCompass(currentHeading);

    // Update user marker on map
    updateUserMarker(userPosition, currentHeading);

    // Center map on user (first time only)
    if (!map.getCamera().center) {
        map.setCamera({
            center: userPosition,
            zoom: 16
        });
    }

    // Update hazards with distances
    updateHazardsDistance();

    // Check speed limit
    checkSpeedLimit();
}

function handleLocationError(error) {
    console.error('Location error:', error);
}

function updateUserMarker(position, heading) {
    if (!datasource || !mapReady) return;
    
    // Remove old marker if exists
    try {
        datasource.getShapes().forEach(shape => {
            if (shape.getProperties().isUser) {
                datasource.remove(shape);
            }
        });
    } catch (error) {
        console.warn('Error removing old marker:', error);
    }

    // Create user position marker
    const marker = new atlas.data.Feature(new atlas.data.Point(position), {
        isUser: true,
        icon: 'marker-blue',
        rotation: heading
    });

    try {
        datasource.add(marker);
    } catch (error) {
        console.warn('Error adding user marker:', error);
    }
}

function centerOnUserLocation() {
    if (userPosition) {
        map.setCamera({
            center: userPosition,
            zoom: 16,
            type: 'ease',
            duration: 1000
        });
    }
}

// Search Functionality
async function performSearch(query) {
    showLoading();
    
    try {
        const searchUrl = `https://atlas.microsoft.com/search/fuzzy/json?api-version=1.0&query=${encodeURIComponent(query)}&subscription-key=${AZURE_MAPS_KEY}`;
        
        const response = await fetch(searchUrl);
        const data = await response.json();
        
        displaySearchResults(data.results);
    } catch (error) {
        console.error('Search error:', error);
    } finally {
        hideLoading();
    }
}

function displaySearchResults(results) {
    const searchResultsDiv = document.getElementById('searchResults');
    searchResultsDiv.innerHTML = '';

    if (results && results.length > 0) {
        results.slice(0, 5).forEach(result => {
            const item = document.createElement('div');
            item.className = 'search-result-item';
            item.innerHTML = `
                <div class="result-title">${result.poi?.name || result.address.freeformAddress}</div>
                <div class="result-address">${result.address.freeformAddress}</div>
            `;
            item.addEventListener('click', () => selectDestination(result));
            searchResultsDiv.appendChild(item);
        });
        searchResultsDiv.classList.add('active');
    } else {
        searchResultsDiv.classList.remove('active');
    }
}

function selectDestination(destination) {
    const destPosition = [destination.position.lon, destination.position.lat];
    
    document.getElementById('searchResults').classList.remove('active');
    document.getElementById('searchInput').value = destination.address.freeformAddress;
    
    // Calculate route
    if (userPosition) {
        calculateRoute(userPosition, destPosition, destination.address.freeformAddress);
    }
}

// Route Calculation
async function calculateRoute(start, end, destinationName) {
    showLoading();

    try {
        const routeUrl = `https://atlas.microsoft.com/route/directions/json?api-version=1.0&subscription-key=${AZURE_MAPS_KEY}&query=${start[1]},${start[0]}:${end[1]},${end[0]}&travelMode=car&traffic=true&computeTravelTimeFor=all`;
        
        const response = await fetch(routeUrl);
        const data = await response.json();

        if (data.routes && data.routes.length > 0) {
            currentRoute = data.routes[0];
            displayRoute(currentRoute, destinationName);
        }
    } catch (error) {
        console.error('Route calculation error:', error);
        alert('Failed to calculate route. Please try again.');
    } finally {
        hideLoading();
    }
}

function displayRoute(route, destinationName) {
    if (!routeDatasource || !mapReady) {
        console.error('Map not ready for route display');
        return;
    }
    
    // Clear previous route
    try {
        routeDatasource.clear();
    } catch (error) {
        console.warn('Error clearing route:', error);
    }

    // Extract route coordinates
    const coordinates = route.legs[0].points.map(point => [point.longitude, point.latitude]);
    
    // Create route line
    const routeLine = new atlas.data.Feature(new atlas.data.LineString(coordinates), {
        color: '#00d4ff'
    });
    routeDatasource.add(routeLine);

    // Fit map to route
    const bbox = atlas.data.BoundingBox.fromData(coordinates);
    map.setCamera({
        bounds: bbox,
        padding: 80
    });

    // Display route info
    const summary = route.summary;
    const durationMinutes = Math.round(summary.travelTimeInSeconds / 60);
    const distanceKm = (summary.lengthInMeters / 1000).toFixed(1);
    const trafficDelay = summary.trafficDelayInSeconds || 0;

    document.getElementById('routeDestination').textContent = destinationName;
    document.getElementById('routeETA').textContent = `${durationMinutes} min`;
    document.getElementById('routeDistance').textContent = `${distanceKm} km`;
    
    // Determine traffic status
    let trafficStatus = 'Good';
    if (trafficDelay > 300) trafficStatus = 'Heavy';
    else if (trafficDelay > 120) trafficStatus = 'Moderate';
    
    document.getElementById('routeTraffic').textContent = trafficStatus;

    // Update ETA in traffic bar
    const arrivalTime = new Date(Date.now() + summary.travelTimeInSeconds * 1000);
    document.getElementById('etaTime').textContent = arrivalTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Update traffic indicator
    const trafficIndicator = document.getElementById('trafficIndicator');
    trafficIndicator.className = 'traffic-indicator ' + trafficStatus.toLowerCase();
    document.getElementById('trafficStatus').textContent = trafficStatus + ' traffic';

    // Display turn-by-turn instructions
    displayTurnInstructions(route.guidance.instructions);

    // Show route panel
    document.getElementById('routePanel').style.display = 'block';

    // Generate hazards along route
    generateRouteHazards(coordinates);
}

function displayTurnInstructions(instructions) {
    const container = document.getElementById('turnInstructions');
    container.innerHTML = '';

    instructions.forEach((instruction, index) => {
        const item = document.createElement('div');
        item.className = 'turn-item';
        
        const icon = getTurnIcon(instruction.maneuver);
        const distance = (instruction.routeOffsetInMeters / 1000).toFixed(1);
        
        item.innerHTML = `
            <div class="turn-icon">
                <i class="${icon}"></i>
            </div>
            <div class="turn-text">
                <h5>${instruction.message}</h5>
                <p>${distance} km</p>
            </div>
        `;
        container.appendChild(item);
    });
}

function getTurnIcon(maneuver) {
    const icons = {
        'TURN_LEFT': 'fas fa-arrow-left',
        'TURN_RIGHT': 'fas fa-arrow-right',
        'STRAIGHT': 'fas fa-arrow-up',
        'ROUNDABOUT_LEFT': 'fas fa-sync-alt',
        'ROUNDABOUT_RIGHT': 'fas fa-sync-alt',
        'ARRIVE': 'fas fa-flag-checkered'
    };
    return icons[maneuver] || 'fas fa-arrow-up';
}

function clearRoute() {
    if (routeDatasource) {
        try {
            routeDatasource.clear();
        } catch (error) {
            console.warn('Error clearing route:', error);
        }
    }
    currentRoute = null;
    document.getElementById('routePanel').style.display = 'none';
    document.getElementById('etaTime').textContent = '--';
    document.getElementById('trafficStatus').textContent = 'Good traffic';
    document.getElementById('trafficIndicator').className = 'traffic-indicator good';
}

function startNavigation() {
    if (currentRoute) {
        alert('Navigation started! Follow the turn-by-turn directions.');
        // In a real app, implement turn-by-turn voice guidance
    }
}

// Hazards Management
function generateRouteHazards(routeCoordinates) {
    if (!routeCoordinates || routeCoordinates.length < 2 || !datasource) return;

    // Clear previous hazards
    try {
        datasource.getShapes().forEach(shape => {
            if (shape.getProperties().isHazard) {
                datasource.remove(shape);
            }
        });
    } catch (error) {
        console.warn('Error clearing hazards:', error);
    }

    // Generate random hazards along route
    const numHazards = Math.min(3, Math.floor(routeCoordinates.length / 50));
    const hazardTypes = ['speedbump', 'accident', 'police'];

    for (let i = 0; i < numHazards; i++) {
        const randomIndex = Math.floor(Math.random() * (routeCoordinates.length - 1));
        const position = routeCoordinates[randomIndex];
        const type = hazardTypes[Math.floor(Math.random() * hazardTypes.length)];

        const hazard = new atlas.data.Feature(new atlas.data.Point(position), {
            isHazard: true,
            type: type,
            icon: getHazardIcon(type),
            name: getHazardName(type)
        });

        datasource.add(hazard);

        // Update hazards database
        const existingHazard = hazardsDatabase.find(h => h.type === type);
        if (existingHazard) {
            existingHazard.lat = position[1];
            existingHazard.lng = position[0];
        }
    }

    updateHazardsDistance();
}

function getHazardIcon(type) {
    const icons = {
        'speedbump': 'marker-yellow',
        'accident': 'marker-red',
        'police': 'marker-blue',
        'hazard': 'marker-orange',
        'roadwork': 'marker-darkblue'
    };
    return icons[type] || 'marker-red';
}

function getHazardName(type) {
    const names = {
        'speedbump': 'Speed Bump',
        'accident': 'Accident',
        'police': 'Police',
        'hazard': 'Hazard',
        'roadwork': 'Road Work'
    };
    return names[type] || 'Hazard';
}

function updateHazardsDistance() {
    if (!userPosition) return;

    const hazardsList = document.getElementById('hazardsList');
    hazardsList.innerHTML = '';

    // Get hazards with valid positions
    const hazardsWithPositions = hazardsDatabase.filter(h => h.lat && h.lng);

    if (hazardsWithPositions.length === 0) {
        hazardsList.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-gray);">No hazards nearby</div>';
        return;
    }

    // Calculate distances and sort
    const hazardsWithDistance = hazardsWithPositions.map(hazard => {
        const distance = calculateDistance(
            userPosition[1], userPosition[0],
            hazard.lat, hazard.lng
        );
        return { ...hazard, distance };
    }).sort((a, b) => a.distance - b.distance);

    // Display nearest hazards
    hazardsWithDistance.slice(0, 5).forEach(hazard => {
        const item = document.createElement('div');
        item.className = 'hazard-item';
        item.innerHTML = `
            <div class="hazard-info">
                <div class="hazard-icon ${hazard.type}">
                    <i class="${getHazardIconClass(hazard.type)}"></i>
                </div>
                <div class="hazard-details">
                    <h4>${hazard.name}</h4>
                    <p>${hazard.description}</p>
                </div>
            </div>
            <div class="hazard-distance">${hazard.distance.toFixed(1)} km</div>
        `;
        hazardsList.appendChild(item);
    });
}

function getHazardIconClass(type) {
    const icons = {
        'speedbump': 'fas fa-road',
        'accident': 'fas fa-car-crash',
        'police': 'fas fa-shield-alt',
        'hazard': 'fas fa-exclamation-triangle',
        'roadwork': 'fas fa-hard-hat'
    };
    return icons[type] || 'fas fa-exclamation-circle';
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Speed Limit Check
function checkSpeedLimit() {
    // Simulated speed limit - in production, use Azure Maps Speed Limit API
    const speedLimit = 50; // km/h
    document.getElementById('limitValue').textContent = speedLimit;

    // Change color if speeding
    const speedLimitDiv = document.getElementById('speedLimit');
    if (currentSpeed > speedLimit) {
        speedLimitDiv.style.background = 'var(--danger-color)';
        speedLimitDiv.style.animation = 'pulse 1s infinite';
    } else {
        speedLimitDiv.style.background = 'var(--success-color)';
        speedLimitDiv.style.animation = 'none';
    }
}

// 3D View Toggle
function toggle3DView() {
    is3DView = !is3DView;
    const btn = document.getElementById('toggle3D');
    
    if (is3DView) {
        map.setCamera({
            pitch: 60,
            type: 'ease',
            duration: 1000
        });
        btn.classList.add('active');
    } else {
        map.setCamera({
            pitch: 0,
            type: 'ease',
            duration: 1000
        });
        btn.classList.remove('active');
    }
}

// Traffic Toggle
function toggleTraffic() {
    if (!mapReady || !trafficFlowLayer || !trafficIncidentLayer) return;
    
    isTrafficVisible = !isTrafficVisible;
    const btn = document.getElementById('toggleTraffic');
    
    try {
        trafficFlowLayer.setOptions({ visible: isTrafficVisible });
        trafficIncidentLayer.setOptions({ visible: isTrafficVisible });
    } catch (error) {
        console.error('Error toggling traffic:', error);
    }

    if (isTrafficVisible) {
        btn.classList.add('active');
    } else {
        btn.classList.remove('active');
    }
}

// Compass Update
function updateCompass(heading) {
    const arrow = document.querySelector('.compass-arrow');
    const direction = document.getElementById('compassDirection');
    
    if (arrow) {
        arrow.style.transform = `rotate(${heading}deg)`;
    }

    // Update direction text
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(heading / 45) % 8;
    direction.textContent = directions[index];

    // Update map bearing to match heading
    if (currentRoute) {
        map.setCamera({
            bearing: heading,
            type: 'ease',
            duration: 500
        });
    }
}

// Report Incident
function reportIncident(type) {
    if (!userPosition) {
        alert('Please enable location services to report incidents');
        return;
    }
    
    if (!datasource || !mapReady) {
        alert('Map is not ready. Please wait a moment and try again.');
        return;
    }

    // Add incident to map
    const incident = new atlas.data.Feature(new atlas.data.Point(userPosition), {
        isHazard: true,
        type: type,
        icon: getHazardIcon(type),
        name: getHazardName(type)
    });

    try {
        datasource.add(incident);
    } catch (error) {
        console.error('Error adding incident:', error);
        alert('Failed to report incident. Please try again.');
        return;
    }

    // Add to database
    hazardsDatabase.push({
        id: Date.now(),
        type: type,
        name: getHazardName(type),
        lat: userPosition[1],
        lng: userPosition[0],
        description: 'User reported'
    });

    updateHazardsDistance();

    document.getElementById('reportModal').classList.remove('active');
    
    // Show confirmation
    alert(`Thank you for reporting a ${getHazardName(type)}!`);
}

// Loading Indicator
function showLoading() {
    document.getElementById('loading').classList.add('active');
}

function hideLoading() {
    document.getElementById('loading').classList.remove('active');
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (watchId) {
        navigator.geolocation.clearWatch(watchId);
    }
});
