// script.js

// The API key provided by the user
const API_KEY = '69ec0ad890ce4cb3b35122328251510';
const BASE_URL = 'https://api.weatherapi.com/v1/current.json';

// DOM elements for the main weather card and form
const mainCardCity = document.getElementById('main-card-city');
const mainCardTemp = document.getElementById('main-card-temp');
const mainCardCondition = document.getElementById('main-card-condition');
const mainCardIcon = document.getElementById('main-card-icon');
const mainCardHumidity = document.getElementById('main-card-humidity');
const mainCardWind = document.getElementById('main-card-wind');
const mainCardUpdate = document.getElementById('main-card-update');
const errorMessage = document.getElementById('error-message');
const weatherForm = document.getElementById('weather-form');
const cityInput = document.getElementById('city-input');
const commonPlacesBody = document.getElementById('common-places-body');


/**
 * Fetches current weather data for a given city.
 * @param {string} city - The name of the city.
 * @returns {object|null} The weather data object or null on error.
 */
async function fetchWeather(city) {
    const url = `${BASE_URL}?key=${API_KEY}&q=${city}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (response.ok) {
            return data;
        } else {
            // Handle API-specific errors (e.g., "No matching location found")
            const errorMsg = data.error?.message || 'City not found or API error.';
            throw new Error(errorMsg);
        }

    } catch (error) {
        console.error(`Error fetching weather for ${city}:`, error.message);
        // Display error only for the user's input city
        if (city === cityInput.value) {
            errorMessage.textContent = `Error: ${error.message}`;
            errorMessage.style.display = 'block';
        }
        return null;
    }
}

/**
 * Updates the main weather card with fetched data.
 * @param {object} data - The weather data object.
 */
function updateMainCard(data) {
    errorMessage.style.display = 'none'; // Hide error on success
    const { name, country } = data.location;
    const { temp_c, humidity, wind_kph, condition, last_updated } = data.current;

    mainCardCity.textContent = `${name}, ${country}`;
    
    // MODIFIED: Use textContent for a clean, large temperature display.
    mainCardTemp.textContent = `${Math.round(temp_c)}°C`; 

    // The condition text and icon are updated.
    mainCardCondition.textContent = condition.text;
    mainCardIcon.src = condition.icon;
    mainCardIcon.alt = condition.text;

    mainCardHumidity.textContent = `${humidity}%`;
    mainCardWind.textContent = `${wind_kph} kph`;
    mainCardUpdate.textContent = last_updated; 
}

/**
 * Initializes the 'Weather for Common Places' table with data for 5 Indian cities.
 */
async function initCommonCities() {
    // Randomly chosen 5 Indian cities
    const indianCities = ['New Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Bengaluru'];
    commonPlacesBody.innerHTML = ''; // Clear previous data

    for (const city of indianCities) {
        const data = await fetchWeather(city);
        if (data) {
            const { name } = data.location;
            const { temp_c, humidity, wind_kph, condition } = data.current;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${name}</strong></td>
                <td>${temp_c}°C</td>
                <td>${humidity}%</td>
                <td>${wind_kph} kph</td>
                <td><img src="${condition.icon}" alt="${condition.text}" style="width: 24px; height: 24px;"> ${condition.text}</td>
            `;
            commonPlacesBody.appendChild(row);
        } else {
             // Display a message if data for a common city failed to load
            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${city}</strong></td>
                <td colspan="4" class="text-danger">Failed to load data.</td>
            `;
            commonPlacesBody.appendChild(row);
        }
    }
}

// --- Event Listener and Initial Load ---

// Handle form submission for the main city search
weatherForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (city) {
        const data = await fetchWeather(city);
        if (data) {
            updateMainCard(data);
        }
    }
});

// Initial application setup
async function init() {
    // 1. Initial fetch for a default city (e.g., Jaipur)
    const initialCity = 'Jaipur';
    cityInput.value = initialCity; 
    const initialData = await fetchWeather(initialCity);
    if (initialData) {
        updateMainCard(initialData);
    } else {
        // Fallback text if initial fetch fails
        mainCardCity.textContent = "City: N/A";
        mainCardTemp.textContent = `N/A`; // Clean fallback
    }

    // 2. Load data for common Indian cities
    initCommonCities();
}

// Run the initialization
init();