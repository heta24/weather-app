const apiKey = "627e19d1a9f0bb08dda3b27c231dd426";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const currentWeatherDiv = document.getElementById("currentWeather");
const forecastDiv = document.getElementById("forecast");

searchBtn.addEventListener("click", async () => {
    const city = cityInput.value.trim();
    if (!city) { alert("Please enter a city name"); return; }

    try {
        // Current Weather
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json();

        if (weatherData.cod !== 200) {
            currentWeatherDiv.innerHTML = `<p>City not found!</p>`;
            forecastDiv.innerHTML = "";
            document.body.className = "default";
            return;
        }

        const { temp, humidity } = weatherData.main;
        const wind = weatherData.wind.speed;
        const desc = weatherData.weather[0].description.toLowerCase();
        const icon = weatherData.weather[0].icon;
        const iconUrl = `http://openweathermap.org/img/wn/${icon}@2x.png`;

        currentWeatherDiv.innerHTML = `
            <h2>Today: ${city}</h2>
            <img src="${iconUrl}" alt="weather icon">
            <p>Temp: ${temp} °C</p>
            <p>Humidity: ${humidity} %</p>
            <p>Wind: ${wind} m/s</p>
            <p>${desc}</p>
        `;

        // Set background gradient
        document.body.className = getBodyClass(desc);

        // Forecast
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;
        const forecastRes = await fetch(forecastUrl);
        const forecastData = await forecastRes.json();
        forecastDiv.innerHTML = "";

        const todayDate = new Date().getDate();
        const forecastByDate = {};

        forecastData.list.forEach(item => {
            const date = new Date(item.dt_txt);
            const day = date.getDate();
            if(day !== todayDate && !forecastByDate[day]) {
                forecastByDate[day] = item;
            }
        });

        const nextDays = Object.keys(forecastByDate).slice(0,3);

        nextDays.forEach((dayKey, index) => {
            const item = forecastByDate[dayKey];
            const date = new Date(item.dt_txt);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

            const temp = item.main.temp;
            const humidity = item.main.humidity;
            const wind = item.wind.speed;
            const desc = item.weather[0].description.toLowerCase();
            const icon = item.weather[0].icon;
            const iconUrl = `http://openweathermap.org/img/wn/${icon}@2x.png`;

            const card = document.createElement("div");
            card.classList.add("forecast-card");
            card.style.backgroundColor = getCardColor(desc);
            card.style.animationDelay = `${index * 0.3}s`;
            card.innerHTML = `
                <h4>${dayName}</h4>
                <img src="${iconUrl}" alt="icon">
                <p>Temp: ${temp} °C</p>
                <p>Humidity: ${humidity} %</p>
                <p>Wind: ${wind} m/s</p>
            `;
            forecastDiv.appendChild(card);
        });

    } catch (error) {
        currentWeatherDiv.innerHTML = `<p>Error fetching data</p>`;
        forecastDiv.innerHTML = "";
        document.body.className = "default";
        console.error(error);
    }
});

function getBodyClass(desc){
    if(desc.includes("rain")) return "rainy";
    if(desc.includes("cloud") || desc.includes("mist") || desc.includes("fog")) return "cloudy";
    return "sunny";
}

function getCardColor(desc){
    if(desc.includes("rain")) return "#5dade2";
    if(desc.includes("cloud") || desc.includes("mist") || desc.includes("fog")) return "#95a5a6";
    return "#f7d358";
}
