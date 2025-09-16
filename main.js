document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".nav-section");

  // Get all state containers
  const weatherContent = document.getElementById("weather-content");
  const loadingState = document.getElementById("loading-state");
  const noResultsState = document.getElementById("no-results-state");
  const errorState = document.getElementById("error-state");

  // Get search elements
  const searchInput = document.querySelector('input[type="search"]');
  const searchButton = document.querySelector(".search-container button");
  const retryButton = document.querySelector(".retry-button");

  // OpenWeather API configuration
  const API_KEY = "d5e2c822f7e68648b5efcc5e3861248e";

  // Function to show a specific state and hide others
  function showState(activeState) {
    // Hide all states first
    weatherContent.classList.add("state-hidden");
    loadingState.classList.add("state-hidden");
    noResultsState.classList.add("state-hidden");
    errorState.classList.add("state-hidden");

    // Show the active state
    activeState.classList.remove("state-hidden");
  }

  // Function to get weather data from OpenWeather API
  async function getWeatherData(query) {
    // Show loading state immediately
    showState(loadingState);

    try {
      // Direct weather API call
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
          query
        )}&units=metric&appid=${API_KEY}`
      );

      // Check if response is successful
      if (!weatherResponse.ok) {
        throw new Error(`Weather API error: ${weatherResponse.status}`);
      }

      const weatherData = await weatherResponse.json();

      // Check if API returned an error
      if (weatherData.cod !== 200) {
        throw new Error(weatherData.message || "Unknown API error");
      }

      // Format the data for our UI
      return {
        location: `${weatherData.name}, ${weatherData.sys.country}`,
        temperature: Math.round(weatherData.main.temp),
        condition: weatherData.weather[0].main.toLowerCase(),
        humidity: weatherData.main.humidity,
        windSpeed: Math.round(weatherData.wind.speed * 3.6), // Convert m/s to km/h
        feelsLike: Math.round(weatherData.main.feels_like),
        description: weatherData.weather[0].description,
        icon: weatherData.weather[0].icon,
      };
    } catch (error) {
      console.error("API Error:", error);
      throw error;
    }
  }

  // Function to handle search
  async function handleSearch() {
    const query = searchInput.value.trim();

    if (query === "") {
      // If empty search, just return to weather content
      showState(weatherContent);
      return;
    }

    try {
      // Get real weather data from API
      const result = await getWeatherData(query);

      // Success - update weather data and show weather content
      updateWeatherData(result);
      showState(weatherContent);
    } catch (error) {
      if (error.message === "no-results" || error.message.includes("404")) {
        showState(noResultsState);
      } else {
        // Update error message with specific error if available
        const errorMessage = document.querySelector("#error-state p");
        if (errorMessage && error.message) {
          errorMessage.textContent = error.message;
        }
        showState(errorState);
      }
    }
  }

  // Function to update weather data with real API response
  function updateWeatherData(data) {
    // Update location
    const locationElement = document.querySelector(".location-date h2");
    if (locationElement) {
      locationElement.textContent = data.location;
    }

    // Update date
    const dateElement = document.querySelector(".location-date p");
    if (dateElement) {
      const now = new Date();
      dateElement.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }

    // Update temperature
    const tempElement = document.querySelector(".temperature");
    if (tempElement) {
      tempElement.textContent = `${data.temperature}°`;
    }

    // Update weather icon
    const weatherIcon = document.querySelector(".current-condition img");
    if (weatherIcon) {
      // Correct mapping based on actual OpenWeather conditions
      const iconMap = {
        clear: "icon-sunny.webp",
        clouds: "icon-partly-cloudy.webp",
        rain: "icon-rain.webp",
        drizzle: "icon-drizzle.webp",
        thunderstorm: "icon-storm.webp",
        snow: "icon-snow.webp",
        mist: "icon-fog.webp",
        fog: "icon-fog.webp",
        haze: "icon-fog.webp",
        smoke: "icon-fog.webp",
      };
      weatherIcon.src = iconMap[data.condition] || "icon-partly-cloudy.webp";
      weatherIcon.alt = data.description;
    }

    // Update weather details
    const detailCards = document.querySelectorAll(".detail-card .card-info");
    if (detailCards.length >= 4) {
      // Feels like
      detailCards[0].textContent = `${data.feelsLike}°`;
      // Humidity
      detailCards[1].textContent = `${data.humidity}%`;
      // Wind (converted to km/h)
      detailCards[2].textContent = `${data.windSpeed} km/h`;
      // Precipitation - you might need to get this from a different API endpoint
      // detailCards[3].textContent = `0 in`; // Keep as is for now
    }

    console.log(`Updated weather for: ${data.location}, ${data.temperature}°C`);
  }

  // Event listeners for search functionality
  searchButton.addEventListener("click", handleSearch);

  // Allow Enter key to trigger search
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  });

  // Retry button functionality
  retryButton.addEventListener("click", () => {
    const lastSearch = searchInput.value;
    if (lastSearch.trim()) {
      handleSearch();
    } else {
      showState(weatherContent);
    }
  });

  // Your existing scroll functionality
  window.addEventListener("scroll", () => {
    // Nav background effect
    if (window.scrollY > 50) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }

    // Target only the specific content sections
    const elementsToCheck = document.querySelectorAll(
      ".header-section h1, .search-container, .location-date, .current-condition, .details-grid, .daily-grid, .hourly-forecast-grid"
    );

    elementsToCheck.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const breakpoint = 100;

      // Use rect.top instead of rect.bottom for more predictable behavior
      if (rect.top < breakpoint && rect.bottom < breakpoint) {
        element.classList.add("blurred");
      } else {
        element.classList.remove("blurred");
      }
    });
  });

  // Testing functions (remove in production)
  window.testStates = {
    showWeather: () => showState(weatherContent),
    showLoading: () => showState(loadingState),
    showNoResults: () => showState(noResultsState),
    showError: () => showState(errorState),
  };
});