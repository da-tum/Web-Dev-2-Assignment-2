// variable Declarations
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const historyList = document.getElementById('historyList');
const terminal = document.getElementById('terminal');

const [valCity, valTemp, valWeather, valHumidity, valWind] =
    ['valCity', 'valTemp', 'valWeather', 'valHumidity', 'valWind'].map(id => document.getElementById(id));

document.addEventListener('DOMContentLoaded', () => loadHistory());

const logToTerminal = (message, isWhite = false) => {
    console.log(message); // Output to standard console as per rubric
    const line = document.createElement('div');
    line.className = `log-line ${isWhite ? 'white' : ''}`;
    line.innerHTML = message.startsWith('[') ? message : `<span class="icon">▶</span>${message}`;
    terminal.appendChild(line);
};

async function checkWeather(city) {
    if (!city?.trim()) return;

    terminal.innerHTML = '';

    logToTerminal('Sync Start', true);

    setTimeout(() => logToTerminal('setTimeout (Macrotask)', true), 0);

    // Demonstrate .then() and .catch()
    Promise.resolve()
        .then(() => logToTerminal('Promise.then (Microtask)', true))
        .catch(err => logToTerminal(`[ERROR] Microtask error: ${err.message}`));

    logToTerminal('Sync End', true);
    logToTerminal('[ASYNC] Start fetching');

    try {
        const API_KEY = "db20464705e64df57bea98e4e599d7f5";
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`);

        if (!res.ok) throw new Error("City Not Found");

        const data = await res.json();

        logToTerminal('[ASYNC] Data received');

        // Update UI
        valCity.textContent = `${data.name}, ${data.sys.country}`;
        valTemp.textContent = `${Math.round(data.main.temp)} °C`;
        valWeather.textContent = data.weather[0].main;
        valHumidity.textContent = `${data.main.humidity}%`;
        valWind.textContent = `${data.wind.speed} m/s`;

        saveCity(data.name);

    } catch (error) {
        logToTerminal(`[ERROR] Network or syntax error: ${error.message}`);
    }
}

// Local Storage
function saveCity(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory')) || [];
    if (history.indexOf(city) === -1) {
        history.unshift(city);
        if (history.length > 5) history.pop();
        localStorage.setItem('weatherHistory', JSON.stringify(history));
        loadHistory();
    }
}

function loadHistory() {
    let history = JSON.parse(localStorage.getItem('weatherHistory')) || [];
    historyList.innerHTML = '';

    for (let city of history) {
        let btn = document.createElement('button');
        btn.className = 'history-tag';
        btn.textContent = city;
        btn.onclick = () => { cityInput.value = city; checkWeather(city); };
        historyList.appendChild(btn);
    }
}

// Listeners
searchBtn.addEventListener('click', () => checkWeather(cityInput.value));
cityInput.addEventListener('keypress', (e) => e.key === 'Enter' && checkWeather(cityInput.value));
