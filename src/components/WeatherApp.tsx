import { useState, useEffect } from 'react';
import { Search, MapPin, Wind, Droplets, Eye, Thermometer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { WeatherCard } from './WeatherCard';
import { ForecastCard } from './ForecastCard';
import { WeatherBackground } from './WeatherBackground';

interface WeatherData {
  location: string;
  country: string;
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  visibility: number;
  feelsLike: number;
  icon: string;
  forecast: ForecastItem[];
}

interface ForecastItem {
  date: string;
  day: string;
  high: number;
  low: number;
  condition: string;
  icon: string;
}

const API_KEY = ''; // We'll use a free weather API that doesn't require a key for demo
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export function WeatherApp() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  // Get user's location on component mount
  useEffect(() => {
    getUserLocation();
  }, []);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetchWeatherByCoords(latitude, longitude);
        },
        () => {
          // Fallback to default location if geolocation fails
          fetchWeatherByCity('New York');
        }
      );
    } else {
      fetchWeatherByCity('New York');
    }
  };

  const fetchWeatherByCoords = async (lat: number, lon: number) => {
    setLoading(true);
    setError('');
    
    try {
      // Get current weather and forecast
      const weatherResponse = await fetch(
        `${WEATHER_API_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      
      if (!weatherResponse.ok) throw new Error('Weather data not found');
      
      const weatherJson = await weatherResponse.json();
      
      // Get location name using reverse geocoding
      const locationResponse = await fetch(
        `${GEOCODING_API_URL}?latitude=${lat}&longitude=${lon}&count=1`
      );
      
      let locationName = 'Unknown Location';
      let country = '';
      
      if (locationResponse.ok) {
        const locationJson = await locationResponse.json();
        if (locationJson.results && locationJson.results.length > 0) {
          locationName = locationJson.results[0].name;
          country = locationJson.results[0].country;
        }
      }
      
      const processedData = processWeatherData(weatherJson, locationName, country);
      setWeatherData(processedData);
    } catch (err) {
      setError('Failed to fetch weather data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByCity = async (city: string) => {
    setLoading(true);
    setError('');
    
    try {
      // First, get coordinates for the city
      const geocodeResponse = await fetch(
        `${GEOCODING_API_URL}?name=${encodeURIComponent(city)}&count=1`
      );
      
      if (!geocodeResponse.ok) throw new Error('City not found');
      
      const geocodeJson = await geocodeResponse.json();
      
      if (!geocodeJson.results || geocodeJson.results.length === 0) {
        throw new Error('City not found');
      }
      
      const { latitude, longitude, name, country } = geocodeJson.results[0];
      
      // Get weather data for the coordinates
      const weatherResponse = await fetch(
        `${WEATHER_API_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      
      if (!weatherResponse.ok) throw new Error('Weather data not found');
      
      const weatherJson = await weatherResponse.json();
      const processedData = processWeatherData(weatherJson, name, country);
      setWeatherData(processedData);
    } catch (err) {
      setError('Failed to fetch weather data. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const processWeatherData = (data: any, location: string, country: string): WeatherData => {
    const current = data.current;
    const daily = data.daily;
    
    // Convert weather code to description
    const getWeatherDescription = (code: number) => {
      const weatherCodes: { [key: number]: { condition: string; description: string; icon: string } } = {
        0: { condition: 'Clear', description: 'Clear sky', icon: '☀️' },
        1: { condition: 'Partly Cloudy', description: 'Mainly clear', icon: '🌤️' },
        2: { condition: 'Partly Cloudy', description: 'Partly cloudy', icon: '⛅' },
        3: { condition: 'Cloudy', description: 'Overcast', icon: '☁️' },
        45: { condition: 'Foggy', description: 'Fog', icon: '🌫️' },
        48: { condition: 'Foggy', description: 'Depositing rime fog', icon: '🌫️' },
        51: { condition: 'Drizzle', description: 'Light drizzle', icon: '🌦️' },
        53: { condition: 'Drizzle', description: 'Moderate drizzle', icon: '🌦️' },
        55: { condition: 'Drizzle', description: 'Dense drizzle', icon: '🌧️' },
        61: { condition: 'Rain', description: 'Slight rain', icon: '🌧️' },
        63: { condition: 'Rain', description: 'Moderate rain', icon: '🌧️' },
        65: { condition: 'Rain', description: 'Heavy rain', icon: '⛈️' },
        71: { condition: 'Snow', description: 'Slight snow', icon: '🌨️' },
        73: { condition: 'Snow', description: 'Moderate snow', icon: '❄️' },
        75: { condition: 'Snow', description: 'Heavy snow', icon: '❄️' },
        95: { condition: 'Thunderstorm', description: 'Thunderstorm', icon: '⛈️' },
      };
      
      return weatherCodes[code] || { condition: 'Unknown', description: 'Unknown weather', icon: '🌡️' };
    };
    
    const currentWeather = getWeatherDescription(current.weather_code);
    
    // Generate forecast for next 5 days
    const forecast: ForecastItem[] = [];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    for (let i = 1; i <= 5; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dayName = days[date.getDay()];
      const weatherInfo = getWeatherDescription(daily.weather_code[i]);
      
      forecast.push({
        date: date.toISOString().split('T')[0],
        day: dayName,
        high: Math.round(daily.temperature_2m_max[i]),
        low: Math.round(daily.temperature_2m_min[i]),
        condition: weatherInfo.condition,
        icon: weatherInfo.icon
      });
    }
    
    return {
      location,
      country,
      temperature: Math.round(current.temperature_2m),
      condition: currentWeather.condition,
      description: currentWeather.description,
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m * 3.6), // Convert m/s to km/h
      visibility: 10, // Default visibility
      feelsLike: Math.round(current.temperature_2m), // Simplified feels like
      icon: currentWeather.icon,
      forecast
    };
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchWeatherByCity(searchQuery.trim());
      setSearchQuery('');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <WeatherBackground condition={weatherData?.condition || 'Clear'} />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in-up">
          <h1 className="text-4xl md:text-6xl font-bold mb-4 neon-glow animate-pulse-glow">
            Weather Station
          </h1>
          <p className="text-muted-foreground text-lg">
            🌤 Spot the Change Before It Strikes
              Advanced weather alerts to keep you prepared for any storm
          </p>
        </div>

        {/* Search */}
        <Card className="glass-card max-w-md mx-auto mb-8 animate-scale-in">
          <form onSubmit={handleSearch} className="flex gap-2 p-4">
            <Input
              type="text"
              placeholder="Search for a city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="cyber-input flex-1"
            />
            <Button type="submit" className="cyber-button" disabled={loading}>
              <Search className="h-4 w-4" />
            </Button>
          </form>
        </Card>

        {error && (
          <div className="text-center mb-8">
            <p className="text-destructive text-lg">{error}</p>
          </div>
        )}

        {loading && (
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 text-primary">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <span>Loading weather data...</span>
            </div>
          </div>
        )}

        {weatherData && (
          <div className="space-y-8 animate-fade-in-up">
            {/* Current Weather */}
            <WeatherCard data={weatherData} />

            {/* Weather Details */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="glass-card p-4 text-center animate-scale-in hover:scale-105 transition-transform">
                <Wind className="h-8 w-8 text-primary mx-auto mb-2 weather-icon" />
                <p className="text-muted-foreground text-sm">Wind Speed</p>
                <p className="text-xl font-bold">{weatherData.windSpeed} km/h</p>
              </Card>
              
              <Card className="glass-card p-4 text-center animate-scale-in hover:scale-105 transition-transform">
                <Droplets className="h-8 w-8 text-primary mx-auto mb-2 weather-icon" />
                <p className="text-muted-foreground text-sm">Humidity</p>
                <p className="text-xl font-bold">{weatherData.humidity}%</p>
              </Card>
              
              <Card className="glass-card p-4 text-center animate-scale-in hover:scale-105 transition-transform">
                <Eye className="h-8 w-8 text-primary mx-auto mb-2 weather-icon" />
                <p className="text-muted-foreground text-sm">Visibility</p>
                <p className="text-xl font-bold">{weatherData.visibility} km</p>
              </Card>
              
              <Card className="glass-card p-4 text-center animate-scale-in hover:scale-105 transition-transform">
                <Thermometer className="h-8 w-8 text-primary mx-auto mb-2 weather-icon" />
                <p className="text-muted-foreground text-sm">Feels Like</p>
                <p className="text-xl font-bold">{weatherData.feelsLike}°C</p>
              </Card>
            </div>

            {/* 5-Day Forecast */}
            <div>
              <h2 className="text-2xl font-bold mb-4 text-center neon-glow">
                5-Day Forecast
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {weatherData.forecast.map((day, index) => (
                  <ForecastCard 
                    key={day.date} 
                    data={day} 
                    delay={index * 100}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}