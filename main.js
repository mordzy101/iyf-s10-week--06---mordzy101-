/**
 * MINIMAL WEATHER APP
 *
 * Demonstrates:
 * - Fetching from real API
 * - Error handling with try/catch
 * - Updating DOM with data
 * - Loading/error states
 */

// Get DOM elements
const form = document.getElementById('searchForm');
const input = document.getElementById('cityInput');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weather = document.getElementById('weather');
const cityName = document.getElementById('cityName');
const forecastCards = document.getElementById('forecastCards');

// API configuration
// Sign up at https://openweathermap.org/api for free API key
// Replace with your own key
const API_KEY = '1bd4952641127831f567ba78281a0d79'; // get your own API
const API_URL = 'https://api.openweathermap.org/data/2.5/forecast';

// LESSON 11 EXERCISE 1: Callback example
function getUserWithCallback(callback) {
    setTimeout(() => {
        const user = {
            name: 'Alex',
            role: 'Student'
        };

        callback(user);
    }, 1000);
}

getUserWithCallback((user) => {
    console.log(`Callback exercise: ${user.name} is a ${user.role}`);
});

// LESSON 11 EXERCISE 2: Promise chaining example
function getUserPromise() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                id: 1,
                name: 'Alex'
            });
        }, 1000);
    });
}

function getUserTasks(user) {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve([
                `${user.name} completed callbacks`,
                `${user.name} completed promises`
            ]);
        }, 1000);
    });
}

getUserPromise()
    .then((user) => {
        console.log(`Promise chaining exercise: loaded ${user.name}`);
        return getUserTasks(user);
    })
    .then((tasks) => {
        console.log('Promise chaining tasks:', tasks);
    })
    .catch((err) => {
        console.error('Promise chaining error:', err);
    });

// LESSON 11 EXERCISE 3: Async/await example
async function runAsyncAwaitExercise() {
    try {
        const user = await getUserPromise();
        const tasks = await getUserTasks(user);

        console.log('Async/await exercise:', tasks);
    } catch (err) {
        console.error('Async/await error:', err);
    }
}

runAsyncAwaitExercise();

// Form submit handler
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const city = input.value.trim();

    if (!city) return;

    await fetchWeather(city);
    input.value = '';
});

// Main fetch function
async function fetchWeather(city) {

    // Show loading, hide others
    loading.classList.remove('hidden');
    error.classList.add('hidden');
    weather.classList.add('hidden');

    try {

        // Build URL with query parameters
        const url =
            `${API_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

        // Fetch from API
        const response = await fetch(url);

        // Check if request was successful
        if (!response.ok) {
            throw new Error(
                response.status === 404
                    ? 'City not found'
                    : `Error: ${response.status}`
            );
        }

        // Parse JSON response
        const data = await response.json();

        // Update DOM with data
        displayWeather(data);

    } catch (err) {

        // Show error message
        error.textContent = err.message;
        error.classList.remove('hidden');

    } finally {

        // Always hide loading
        loading.classList.add('hidden');
    }
}

// Display 5-day forecast data in DOM
function displayWeather(data) {
    cityName.textContent = `${data.city.name}, ${data.city.country}`;
    forecastCards.innerHTML = '';

    const dailyForecasts = getDailyForecasts(data.list);

    dailyForecasts.forEach((forecast) => {
        const card = document.createElement('article');
        card.className = 'forecast-card';

        const date = document.createElement('h3');
        date.textContent = formatForecastDate(forecast.dt_txt);

        const icon = document.createElement('img');
        icon.src = `https://openweathermap.org/img/wn/${forecast.weather[0].icon}@2x.png`;
        icon.alt = forecast.weather[0].description;

        const temp = document.createElement('p');
        temp.className = 'forecast-temp';
        temp.textContent = `${Math.round(forecast.main.temp)}\u00B0C`;

        const description = document.createElement('p');
        description.textContent = capitalizeText(forecast.weather[0].description);

        const details = document.createElement('p');
        details.className = 'forecast-details';
        details.textContent =
            `Feels like ${Math.round(forecast.main.feels_like)}\u00B0C - ` +
            `Humidity ${forecast.main.humidity}% - ` +
            `Wind ${Math.round(forecast.wind.speed)} m/s`;

        card.append(date, icon, temp, description, details);
        forecastCards.appendChild(card);
    });

    weather.classList.remove('hidden');
}

function getDailyForecasts(forecasts) {
    const forecastsByDate = {};

    forecasts.forEach((forecast) => {
        const date = forecast.dt_txt.split(' ')[0];

        if (!forecastsByDate[date] || forecast.dt_txt.includes('12:00:00')) {
            forecastsByDate[date] = forecast;
        }
    });

    return Object.values(forecastsByDate).slice(0, 5);
}

function formatForecastDate(dateText) {
    const date = new Date(dateText);

    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
}

function capitalizeText(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}
