require('dotenv').config();

const { App } = require('@slack/bolt');
const cron = require('node-cron');
const { getStockholmWeather, formatWeatherBlocks, formatWeatherText } = require('./weather-service');

console.log(':flag-se: STOCKHOLM WEATHER NOTIFICATION APP');
console.log('Sending daily weather updates every morning');

// Initialize app with Socket Mode
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
  logLevel: process.env.NODE_ENV === 'development' ? 'DEBUG' : 'INFO'
});

// Channel to send weather notifications
const WEATHER_CHANNEL = process.env.WEATHER_CHANNEL_ID || process.env.SLACK_CHANNEL_ID;
const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

console.log('Weather app initialized');

/**
 * Send weather notification to the configured channel
 */
async function sendWeatherNotification() {
  console.log('Preparing to send Stockholm weather notification...');

  if (!OPENWEATHER_API_KEY) {
    console.error('OPENWEATHER_API_KEY is not set. Cannot fetch weather data.');
    return;
  }

  if (!WEATHER_CHANNEL) {
    console.error('WEATHER_CHANNEL_ID or SLACK_CHANNEL_ID is not set. Cannot send notification.');
    return;
  }

  try {
    const weatherData = await getStockholmWeather(OPENWEATHER_API_KEY);
    const blocks = formatWeatherBlocks(weatherData);
    const text = formatWeatherText(weatherData);

    await app.client.chat.postMessage({
      channel: WEATHER_CHANNEL,
      text: text,
      blocks: blocks
    });

    console.log(`Weather notification sent to channel ${WEATHER_CHANNEL}`);
    console.log(`Current conditions: ${weatherData.summary}, ${weatherData.temperature}`);
  } catch (error) {
    console.error('Failed to send weather notification:', error);
  }
}

// Handle function_executed event for workflow integration
app.event('function_executed', async ({ event, client }) => {
  console.log('FUNCTION_EXECUTED EVENT RECEIVED');
  console.log('Event details:', JSON.stringify(event, null, 2));

  if (event.function.callback_id === 'stockholm_weather') {
    console.log('Stockholm weather function triggered');

    try {
      if (!OPENWEATHER_API_KEY) {
        await client.functions.completeError({
          function_execution_id: event.function_execution_id,
          error: 'OPENWEATHER_API_KEY is not configured'
        });
        return;
      }

      const weatherData = await getStockholmWeather(OPENWEATHER_API_KEY);

      const outputs = {
        weather_summary: weatherData.summary,
        temperature: weatherData.temperature,
        feels_like: weatherData.feelsLike,
        high_low: weatherData.highLow,
        humidity: weatherData.humidity,
        wind: weatherData.wind,
        sunrise: weatherData.sunrise,
        sunset: weatherData.sunset,
        forecast: weatherData.todayForecast,
        full_report: formatWeatherText(weatherData),
        timestamp: weatherData.timestamp
      };

      await client.functions.completeSuccess({
        function_execution_id: event.function_execution_id,
        outputs: outputs
      });

      console.log('Stockholm weather function completed successfully');
    } catch (error) {
      console.error('Stockholm weather function error:', error);

      await client.functions.completeError({
        function_execution_id: event.function_execution_id,
        error: `Weather fetch failed: ${error.message}`
      });
    }
  }
});

// Register function handler directly as backup
app.function('stockholm_weather', async ({ inputs, complete, fail }) => {
  console.log('Direct stockholm_weather function triggered');

  try {
    if (!OPENWEATHER_API_KEY) {
      await fail({ error: 'OPENWEATHER_API_KEY is not configured' });
      return;
    }

    const weatherData = await getStockholmWeather(OPENWEATHER_API_KEY);

    const outputs = {
      weather_summary: weatherData.summary,
      temperature: weatherData.temperature,
      feels_like: weatherData.feelsLike,
      high_low: weatherData.highLow,
      humidity: weatherData.humidity,
      wind: weatherData.wind,
      sunrise: weatherData.sunrise,
      sunset: weatherData.sunset,
      forecast: weatherData.todayForecast,
      full_report: formatWeatherText(weatherData),
      timestamp: weatherData.timestamp
    };

    await complete({ outputs });
    console.log('Direct function completed successfully');
  } catch (error) {
    console.error('Direct function error:', error);
    await fail({ error: `Weather fetch failed: ${error.message}` });
  }
});

// Slash command for manual weather check
app.command('/stockholm-weather', async ({ command, ack, respond }) => {
  await ack();
  console.log(`Weather command received from user ${command.user_id}`);

  try {
    if (!OPENWEATHER_API_KEY) {
      await respond('Weather service is not configured. Please set OPENWEATHER_API_KEY.');
      return;
    }

    const weatherData = await getStockholmWeather(OPENWEATHER_API_KEY);
    const blocks = formatWeatherBlocks(weatherData);
    const text = formatWeatherText(weatherData);

    await respond({
      text: text,
      blocks: blocks,
      response_type: 'in_channel'
    });
  } catch (error) {
    console.error('Slash command error:', error);
    await respond(`Failed to fetch weather: ${error.message}`);
  }
});

// Message trigger for weather check
app.message(/^(stockholm weather|weather stockholm|väder)$/i, async ({ message, say }) => {
  console.log('Weather message trigger received');

  try {
    if (!OPENWEATHER_API_KEY) {
      await say('Weather service is not configured. Please set OPENWEATHER_API_KEY.');
      return;
    }

    const weatherData = await getStockholmWeather(OPENWEATHER_API_KEY);
    const blocks = formatWeatherBlocks(weatherData);
    const text = formatWeatherText(weatherData);

    await say({
      text: text,
      blocks: blocks
    });
  } catch (error) {
    console.error('Message handler error:', error);
    await say(`Failed to fetch weather: ${error.message}`);
  }
});

// Test message
app.message('weather test', async ({ say }) => {
  console.log('Weather test message received');
  await say(':sunny: Stockholm Weather Bot is running! Send "stockholm weather" to get the current forecast.');
});

// Log all events for debugging
app.event(/.*/, async ({ event }) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`EVENT: ${event.type}`);
  }
});

// Global error handler
app.error(async (error) => {
  console.error('Global app error:', error);
});

// Start the app
(async () => {
  try {
    await app.start();

    console.log('');
    console.log('STOCKHOLM WEATHER BOT IS RUNNING!');
    console.log('');
    console.log('Configuration:');
    console.log(`  - Weather Channel: ${WEATHER_CHANNEL || 'NOT SET'}`);
    console.log(`  - OpenWeather API: ${OPENWEATHER_API_KEY ? 'Configured' : 'NOT SET'}`);
    console.log('');

    // Schedule morning weather notification
    // Runs at 7:00 AM Stockholm time (Europe/Stockholm timezone)
    const scheduledTime = process.env.WEATHER_SCHEDULE || '0 7 * * *';

    cron.schedule(scheduledTime, () => {
      console.log('Scheduled weather notification triggered');
      sendWeatherNotification();
    }, {
      scheduled: true,
      timezone: 'Europe/Stockholm'
    });

    console.log(`Morning weather notification scheduled: ${scheduledTime} (Europe/Stockholm)`);
    console.log('');
    console.log('Available commands:');
    console.log('  - /stockholm-weather - Get current weather');
    console.log('  - "stockholm weather" or "väder" in chat');
    console.log('  - "weather test" - Test bot connectivity');
    console.log('');

    // Send initial weather notification if requested
    if (process.env.SEND_WEATHER_ON_START === 'true') {
      console.log('Sending initial weather notification...');
      await sendWeatherNotification();
    }

  } catch (error) {
    console.error('Failed to start weather app:', error);
    process.exit(1);
  }
})();
