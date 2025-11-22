// App.js
import React, { useState, useEffect } from 'react';
import './App.css';

const App = () => {
  const [parkingData, setParkingData] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('Downtown');
  const [userLocation, setUserLocation] = useState(null);
  const [searchTime, setSearchTime] = useState(15); // Default search time in minutes
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [reservation, setReservation] = useState(null);

  // Mock IoT sensor data - in real implementation, this would come from actual sensors
  const mockParkingData = {
    'Downtown': [
      { id: 1, status: 'available', type: 'standard', distance: 0.2 },
      { id: 2, status: 'occupied', type: 'standard', distance: 0.3 },
      { id: 3, status: 'available', type: 'ev', distance: 0.5 },
      { id: 4, status: 'available', type: 'disabled', distance: 0.4 },
      { id: 5, status: 'occupied', type: 'standard', distance: 0.6 },
      { id: 6, status: 'available', type: 'standard', distance: 0.7 },
    ],
    'Shopping Mall': [
      { id: 1, status: 'occupied', type: 'standard', distance: 0.8 },
      { id: 2, status: 'available', type: 'standard', distance: 1.0 },
      { id: 3, status: 'available', type: 'ev', distance: 1.2 },
      { id: 4, status: 'occupied', type: 'disabled', distance: 1.1 },
      { id: 5, status: 'available', type: 'standard', distance: 1.3 },
    ],
    'Airport': [
      { id: 1, status: 'available', type: 'standard', distance: 2.5 },
      { id: 2, status: 'available', type: 'standard', distance: 2.7 },
      { id: 3, status: 'occupied', type: 'ev', distance: 2.9 },
      { id: 4, status: 'available', type: 'disabled', distance: 3.1 },
    ]
  };

  // AI-powered recommendation based on time, location, and availability
  const generateAIRecommendation = () => {
    const availableSpots = parkingData.filter(spot => spot.status === 'available').length;
    const totalSpots = parkingData.length;
    const occupancyRate = ((totalSpots - availableSpots) / totalSpots) * 100;
    
    const now = new Date();
    const hour = now.getHours();
    
    let recommendation = '';
    
    if (occupancyRate > 80) {
      recommendation = "High demand area. Consider alternative parking locations nearby.";
    } else if (hour >= 7 && hour <= 9) {
      recommendation = "Morning rush hour. Book now to secure your spot!";
    } else if (hour >= 16 && hour <= 18) {
      recommendation = "Evening commute time. Reserve your parking to avoid delays.";
    } else {
      recommendation = "Good availability. You can park directly or reserve for convenience.";
    }
    
    // Add environmental impact message
    const savedFuel = (searchTime * 0.1).toFixed(2); // Assuming 0.1L fuel per minute of search
    recommendation += ` Estimated fuel savings: ${savedFuel}L with SmartPark+.`;
    
    setAiRecommendation(recommendation);
  };

  // Initialize parking data
  useEffect(() => {
    setParkingData(mockParkingData[selectedLocation]);
    generateAIRecommendation();
    
    // Simulate IoT data updates
    const interval = setInterval(() => {
      setParkingData(prevData => {
        const updatedData = [...prevData];
        // Randomly change one parking spot status to simulate real-time updates
        const randomIndex = Math.floor(Math.random() * updatedData.length);
        updatedData[randomIndex].status = 
          updatedData[randomIndex].status === 'available' ? 'occupied' : 'available';
        return updatedData;
      });
      generateAIRecommendation();
    }, 10000); // Update every 10 seconds
    
    return () => clearInterval(interval);
  }, [selectedLocation]);

  // Handle location selection
  const handleLocationChange = (location) => {
    setSelectedLocation(location);
  };

  // Handle parking spot reservation
  const handleReservation = (spotId) => {
    const spot = parkingData.find(s => s.id === spotId);
    if (spot && spot.status === 'available') {
      setReservation({
        id: spotId,
        location: selectedLocation,
        type: spot.type,
        timestamp: new Date().toLocaleString()
      });
      
      // In a real implementation, this would update the IoT system
      alert(`Parking spot ${spotId} reserved successfully!`);
    } else {
      alert('This parking spot is no longer available. Please select another one.');
    }
  };

  // Calculate environmental impact
  const calculateEnvironmentalImpact = () => {
    const fuelSaved = (searchTime * 0.6 * 0.1).toFixed(2); // 60% reduction, 0.1L per minute
    const co2Reduced = (fuelSaved * 2.3).toFixed(2); // 2.3kg CO2 per liter of petrol
    return { fuelSaved, co2Reduced };
  };

  const environmentalImpact = calculateEnvironmentalImpact();

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1>SmartPark+</h1>
          <p>Eco-Friendly Sensor Based Smart Parking System</p>
        </div>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-value">{parkingData.filter(spot => spot.status === 'available').length}</span>
            <span className="stat-label">Available Spots</span>
          </div>
          <div className="stat">
            <span className="stat-value">{searchTime}</span>
            <span className="stat-label">Avg. Search Time (min)</span>
          </div>
          <div className="stat">
            <span className="stat-value">{environmentalImpact.fuelSaved}L</span>
            <span className="stat-label">Fuel Saved</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <section className="location-selector">
          <h2>Select Parking Location</h2>
          <div className="location-buttons">
            {Object.keys(mockParkingData).map(location => (
              <button
                key={location}
                className={`location-btn ${selectedLocation === location ? 'active' : ''}`}
                onClick={() => handleLocationChange(location)}
              >
                {location}
              </button>
            ))}
          </div>
        </section>

        <section className="ai-recommendation">
          <h2>AI Parking Assistant</h2>
          <div className="recommendation-card">
            <p>{aiRecommendation}</p>
          </div>
        </section>

        <section className="parking-visualization">
          <h2>Real-Time Parking Availability - {selectedLocation}</h2>
          <div className="parking-grid">
            {parkingData.map(spot => (
              <div 
                key={spot.id} 
                className={`parking-spot ${spot.status} ${spot.type}`}
                onClick={() => handleReservation(spot.id)}
              >
                <div className="spot-number">{spot.id}</div>
                <div className="spot-status">{spot.status}</div>
                <div className="spot-type">{spot.type}</div>
                <div className="spot-distance">{spot.distance} km</div>
                {spot.status === 'available' && (
                  <button className="reserve-btn">Reserve</button>
                )}
              </div>
            ))}
          </div>
          <div className="parking-legend">
            <div className="legend-item">
              <div className="legend-color available"></div>
              <span>Available</span>
            </div>
            <div className="legend-item">
              <div className="legend-color occupied"></div>
              <span>Occupied</span>
            </div>
            <div className="legend-item">
              <div className="legend-color ev"></div>
              <span>EV Charging</span>
            </div>
            <div className="legend-item">
              <div className="legend-color disabled"></div>
              <span>Accessible</span>
            </div>
          </div>
        </section>

        <section className="environmental-impact">
          <h2>Environmental Impact</h2>
          <div className="impact-cards">
            <div className="impact-card">
              <h3>Fuel Savings</h3>
              <p className="impact-value">{environmentalImpact.fuelSaved} L</p>
              <p>With SmartPark+ reducing search time by 60%</p>
            </div>
            <div className="impact-card">
              <h3>CO₂ Reduction</h3>
              <p className="impact-value">{environmentalImpact.co2Reduced} kg</p>
              <p>Equivalent to planting {Math.round(environmentalImpact.co2Reduced / 21)} trees</p>
            </div>
            <div className="impact-card">
              <h3>Time Saved</h3>
              <p className="impact-value">{searchTime * 0.6} min</p>
              <p>Per parking search on average</p>
            </div>
          </div>
        </section>

        {reservation && (
          <section className="reservation-details">
            <h2>Your Reservation</h2>
            <div className="reservation-card">
              <p><strong>Location:</strong> {reservation.location}</p>
              <p><strong>Spot:</strong> {reservation.id} ({reservation.type})</p>
              <p><strong>Reserved at:</strong> {reservation.timestamp}</p>
              <button onClick={() => setReservation(null)}>Cancel Reservation</button>
            </div>
          </section>
        )}

        <section className="iot-integration">
          <h2>IoT Integration</h2>
          <div className="iot-dashboard">
            <div className="iot-component">
              <h3>Ultrasonic Sensors</h3>
              <p>Real-time occupancy detection with 95%+ accuracy</p>
              <div className="sensor-status active">Active</div>
            </div>
            <div className="iot-component">
              <h3>LoRaWAN Communication</h3>
              <p>Long-range, low-power data transmission</p>
              <div className="sensor-status active">Active</div>
            </div>
            <div className="iot-component">
              <h3>Cloud Connectivity</h3>
              <p>Real-time data processing and analytics</p>
              <div className="sensor-status active">Active</div>
            </div>
            <div className="iot-component">
              <h3>Solar Power</h3>
              <p>Sustainable energy for all IoT components</p>
              <div className="sensor-status active">Active</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <p>SmartPark+ - Eco-Friendly Sensor Based Smart Parking System</p>
        <p>Project by Siddharth Singh & Uday Kumar | Guided by Ms. Meena Kumari</p>
        <p>ABES Institute of Technology, Ghaziabad</p>
      </footer>
    </div>
  );
};

export default App;