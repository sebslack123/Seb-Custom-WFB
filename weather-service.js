/**
 * Weather Service for Stockholm
 * Fetches current weather and forecast data using OpenWeatherMap API
 */

const https = require('https');

// Stockholm coordinates
const STOCKHOLM_LAT = 59.3293;
const STOCKHOLM_LON = 18.0686;

/**
 * Fetch weather data from OpenWeatherMap API
 */
async function fetchWeatherData(apiKey) {
  return new Promise((resolve, reject) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${STOCKHOLM_LAT}&lon=${STOCKHOLM_LON}&appid=${apiKey}&units=metric`;

    https.get(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const weather = JSON.parse(data);
          if (weather.cod && weather.cod !== 200) {
            reject(new Error(weather.message || 'Failed to fetch weather data'));
            return;
          }
          resolve(weather);
        } catch (error) {
          reject(error);
        }
      });
    }).on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Fetch 5-day forecast from OpenWeatherMap API
 */
async function fetchForecastData(apiKey) {
  return new Promise((resolve, reject) => {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${STOCKHOLM_LAT}&lon=${STOCKHOLM_LON}&appid=${apiKey}&units=metric&cnt=8`;

    https.get(url, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const forecast = JSON.parse(data);
          if (forecast.cod && forecast.cod !== '200') {
            reject(new Error(forecast.message || 'Failed to fetch forecast data'));
            return;
          }
          resolve(forecast);
        } catch (error) {
          reject(error);
        }
      });
    }).on('error', (error) => {
      reject(error);
    });
  });
}

/**
 * Get weather emoji based on condition
 */
function getWeatherEmoji(weatherId) {
  if (weatherId >= 200 && weatherId < 300) return ':thunder_cloud_and_rain:'; // Thunderstorm
  if (weatherId >= 300 && weatherId < 400) return ':rain_cloud:'; // Drizzle
  if (weatherId >= 500 && weatherId < 600) return ':rain_cloud:'; // Rain
  if (weatherId >= 600 && weatherId < 700) return ':snowflake:'; // Snow
  if (weatherId >= 700 && weatherId < 800) return ':fog:'; // Atmosphere (fog, mist)
  if (weatherId === 800) return ':sunny:'; // Clear
  if (weatherId > 800) return ':partly_sunny:'; // Clouds
  return ':thermometer:';
}

/**
 * Format temperature with color indicator
 */
function formatTemperature(temp) {
  const rounded = Math.round(temp);
  if (rounded <= 0) return `${rounded}°C :cold_face:`;
  if (rounded >= 25) return `${rounded}°C :hot_face:`;
  return `${rounded}°C`;
}

/**
 * Get wind direction from degrees
 */
function getWindDirection(degrees) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

/**
 * Generate Stockholm weather report
 */
async function getStockholmWeather(apiKey) {
  console.log('Fetching Stockholm weather data...');

  const [currentWeather, forecast] = await Promise.all([
    fetchWeatherData(apiKey),
    fetchForecastData(apiKey)
  ]);

  const weather = currentWeather;
  const weatherEmoji = getWeatherEmoji(weather.weather[0].id);
  const condition = weather.weather[0].description;
  const temp = formatTemperature(weather.main.temp);
  const feelsLike = formatTemperature(weather.main.feels_like);
  const humidity = weather.main.humidity;
  const windSpeed = Math.round(weather.wind.speed * 3.6); // Convert m/s to km/h
  const windDir = getWindDirection(weather.wind.deg);
  const sunrise = new Date(weather.sys.sunrise * 1000).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
  const sunset = new Date(weather.sys.sunset * 1000).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });

  // Process forecast for today
  const todayForecast = forecast.list.slice(0, 4).map(item => {
    const time = new Date(item.dt * 1000).toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
    const emoji = getWeatherEmoji(item.weather[0].id);
    return `${time}: ${emoji} ${Math.round(item.main.temp)}°C`;
  }).join(' | ');

  // Find high/low for the day
  const temps = forecast.list.slice(0, 8).map(item => item.main.temp);
  const highTemp = Math.round(Math.max(...temps));
  const lowTemp = Math.round(Math.min(...temps));

  const timestamp = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm' });

  return {
    summary: `${weatherEmoji} ${condition.charAt(0).toUpperCase() + condition.slice(1)}`,
    temperature: temp,
    feelsLike: feelsLike,
    highLow: `${highTemp}°C / ${lowTemp}°C`,
    humidity: `${humidity}%`,
    wind: `${windSpeed} km/h ${windDir}`,
    sunrise: sunrise,
    sunset: sunset,
    todayForecast: todayForecast,
    timestamp: timestamp,
    weatherId: weather.weather[0].id,
    rawData: weather
  };
}

/**
 * Format weather data as Slack blocks
 */
function formatWeatherBlocks(weatherData) {
  return [
    {
      type: "header",
      text: {
        type: "plain_text",
        text: ":flag-se: Good Morning Stockholm!",
        emoji: true
      }
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Today's Weather Report*\n${weatherData.timestamp}`
      }
    },
    {
      type: "divider"
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Conditions:*\n${weatherData.summary}`
        },
        {
          type: "mrkdwn",
          text: `*Temperature:*\n${weatherData.temperature}`
        },
        {
          type: "mrkdwn",
          text: `*Feels Like:*\n${weatherData.feelsLike}`
        },
        {
          type: "mrkdwn",
          text: `*High/Low:*\n${weatherData.highLow}`
        },
        {
          type: "mrkdwn",
          text: `*Humidity:*\n${weatherData.humidity}`
        },
        {
          type: "mrkdwn",
          text: `*Wind:*\n:dash: ${weatherData.wind}`
        }
      ]
    },
    {
      type: "divider"
    },
    {
      type: "section",
      fields: [
        {
          type: "mrkdwn",
          text: `*Sunrise:*\n:sunrise: ${weatherData.sunrise}`
        },
        {
          type: "mrkdwn",
          text: `*Sunset:*\n:city_sunset: ${weatherData.sunset}`
        }
      ]
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: `*Today's Forecast:*\n${weatherData.todayForecast}`
      }
    },
    {
      type: "context",
      elements: [
        {
          type: "mrkdwn",
          text: "_Powered by Stockholm Weather Bot_ :robot_face:"
        }
      ]
    }
  ];
}

/**
 * Format weather data as plain text
 */
function formatWeatherText(weatherData) {
  return `:flag-se: *Stockholm Weather Report*

${weatherData.summary} | ${weatherData.temperature} (feels like ${weatherData.feelsLike})

:chart_with_upwards_trend: High/Low: ${weatherData.highLow}
:droplet: Humidity: ${weatherData.humidity}
:dash: Wind: ${weatherData.wind}
:sunrise: Sunrise: ${weatherData.sunrise} | :city_sunset: Sunset: ${weatherData.sunset}

*Forecast:* ${weatherData.todayForecast}

_Updated: ${weatherData.timestamp}_`;
}

module.exports = {
  getStockholmWeather,
  formatWeatherBlocks,
  formatWeatherText
};
