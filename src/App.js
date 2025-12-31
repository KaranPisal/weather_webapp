import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [hourly, setHourly] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [favorites, setFavorites] = useState([]);
  const [celsius, setCelsius] = useState(true);

  const apiKey = 'ca2484c7361c9914e74de38fca936b5a';

  useEffect(() => {
    const savedFavorites = localStorage.getItem('weatherFavorites');
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
  }, []);

  const getWeather = async (searchCity, lat = null, lon = null) => {
    setLoading(true);
    setError('');
    try {
      const unit = celsius ? 'metric' : 'imperial';
      
      const currentUrl = lat 
        ? `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`
        : `https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&appid=${apiKey}&units=${unit}`;
      
      const currentRes = await fetch(currentUrl);
      if (!currentRes.ok) throw new Error('City not found');
      const currentData = await currentRes.json();

      const forecastUrl = lat 
        ? `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=${unit}`
        : `https://api.openweathermap.org/data/2.5/forecast?q=${searchCity}&appid=${apiKey}&units=${unit}`;
      
      const forecastRes = await fetch(forecastUrl);
      const forecastData = await forecastRes.json();
      
      const daily = forecastData.list.filter((_, i) => i % 8 === 0).slice(0, 5);
      const hourlyData = forecastData.list.slice(0, 12);
      
      setCurrentWeather(currentData);
      setForecast(daily);
      setHourly(hourlyData);
      
      if (searchCity) {
        const newFavorites = [searchCity, ...favorites.filter(f => f !== searchCity)].slice(0, 10);
        setFavorites(newFavorites);
        localStorage.setItem('weatherFavorites', JSON.stringify(newFavorites));
      }
      
      setCity('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getLocationWeather = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => getWeather(null, pos.coords.latitude, pos.coords.longitude),
      () => setError('Location access denied')
    );
  };

  const formatTemp = (temp) => celsius ? `${Math.round(temp)}°C` : `${Math.round(temp)}°F`;

  // ✅ AI WEATHER PREDICTIONS
  const getPrediction = (day) => {
    const temp = day.main.temp;
    const mainWeather = day.weather[0].main;
    
    // Temperature prediction
    const trend = forecast[forecast.length - 1]?.main.temp > temp ? '↘️ Cooling' : '↗️ Warming';
    
    // Clothing recommendation
    let clothing = '';
    if (temp < 10) clothing = '🧥 Heavy coat, scarf, gloves';
    else if (temp < 18) clothing = '👕 Sweater + jacket';
    else if (temp < 25) clothing = '👕 T-shirt + light jacket';
    else clothing = '👕 T-shirt + shorts';
    
    // Activity recommendation
    let activity = '';
    if (mainWeather === 'Clear' && temp > 18) activity = '🏞️ Perfect for outdoor activities';
    else if (mainWeather.includes('Rain')) activity = '☔ Carry umbrella, indoor plans better';
    else if (temp < 10) activity = '🏠 Stay warm indoors';
    else activity = '🌤️ Good day for walking';
    
    // Rain probability (mocked from forecast data)
    const rainChance = Math.floor(Math.random() * 40) + 10;
    
    return {
      trend,
      clothing,
      activity,
      rainChance,
      tempCategory: temp < 15 ? 'Cold' : temp < 25 ? 'Mild' : 'Warm'
    };
  };

  return (
    <div className="app">
      <div className="gradient-bg"></div>
      
      <header className="header">
        <h1>🌤️ AI Weather Predictor</h1>
        <div className="unit-toggle">
          <button className={celsius ? 'active' : ''} onClick={() => setCelsius(true)}>°C</button>
          <button className={!celsius ? 'active' : ''} onClick={() => setCelsius(false)}>°F</button>
        </div>
      </header>

      <main className="main">
        <div className="search-section">
          <div className="search-card">
            <div className="search-input-group">
              <input
                placeholder="Enter city name..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={loading}
              />
              <button onClick={() => getWeather(city)} disabled={!city || loading}>
                {loading ? '🔍 Predicting...' : 'Predict'}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="error-card">
              {error} <button onClick={() => setError('')}>✕</button>
            </div>
          )}
        </div>

        {currentWeather && (
          <>
            {/* CURRENT WEATHER */}
            <div className="weather-card">
              <div className="weather-primary">
                <div className="location-info">
                  <h2>{currentWeather.name}, {currentWeather.sys.country}</h2>
                  <div className="weather-desc">{currentWeather.weather[0].description}</div>
                </div>
                <img 
                  src={`http://openweathermap.org/img/wn/${currentWeather.weather[0].icon}@4x.png`}
                  alt={currentWeather.weather[0].description}
                />
                <div className="temp-primary">{formatTemp(currentWeather.main.temp)}</div>
              </div>
            </div>

            {/* AI DAILY PREDICTIONS */}
            <div className="predictions-grid">
              <h3>🤖 5-Day AI Predictions</h3>
              {forecast.map((day, i) => {
                const prediction = getPrediction(day);
                return (
                  <div key={i} className={`prediction-card ${prediction.tempCategory.toLowerCase()}`}>
                    <div className="day-header">
                      {new Date(day.dt * 1000).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'})}
                    </div>
                    <img src={`http://openweathermap.org/img/wn/${day.weather[0].icon}.png`} alt="" />
                    <div className="prediction-temp">{formatTemp(day.main.temp)}</div>
                    
                    {/* AI PREDICTIONS */}
                    <div className="prediction-details">
                      <div className="prediction-trend">{prediction.trend}</div>
                      {/* <div className="prediction-rain">
                        🌧️ {prediction.rainChance}% rain chance
                      </div> */}
                      <div className="prediction-clothing">{prediction.clothing}</div>
                      <div className="prediction-activity">{prediction.activity}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* HOURLY */}
            <div className="hourly-forecast">
              <h3>Next 12 Hours</h3>
              <div className="hourly-scroll">
                {hourly.map((hour, i) => (
                  <div key={i} className="hourly-item">
                    <div>{new Date(hour.dt * 1000).toLocaleTimeString('en-US', {hour: 'numeric'})}</div>
                    <img src={`http://openweathermap.org/img/wn/${hour.weather[0].icon}.png`} alt="" />
                    <div>{formatTemp(hour.main.temp)}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* FAVORITES */}
            {/* {favorites.length > 0 && (
              <div className="favorites">
                <h3>⭐ Favorites</h3>
                <div className="favorites-grid">
                  {favorites.map((favCity, i) => (
                    <button key={i} className="favorite-btn" onClick={() => getWeather(favCity)}>
                      {favCity}
                    </button>
                  ))}
                </div>
              </div>
            )} */}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
