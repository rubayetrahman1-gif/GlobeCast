var apiKey = "rc_live_967936cdd5a14452a2ab05bf3be12d6c";

document.getElementById("searchForm").addEventListener("submit", function(event) {
    event.preventDefault();
    connect();
});

function connect() {

    var searchTerm = document.getElementById("searchBox").value.trim();

    var oldContent = document.getElementById("displayArea");
    var status = document.getElementById("status");

    oldContent.textContent = "";

    if (searchTerm == "") {
        status.textContent = "Please enter a country name.";
        return;
    }

    status.textContent = "Searching...";

    var url = `https://api.restcountries.com/countries/v5/names.common?q=${encodeURIComponent(searchTerm)}`;

    fetch(url, {
        headers: {
            "Authorization": "Bearer " + apiKey
        }
    })
    .then(res => {
        if (res.status == 404) {
            return { data: { objects: [] } };
        }

        if (!res.ok) {
            throw new Error("Country API request failed.");
        }

        return res.json();
    })
    .then(data => display(data))
    .catch(error => {
        status.textContent = "Unable to load country data. Check your API key and connection.";
    });
}



function display(data) {

    var oldContent = document.getElementById("displayArea");
    oldContent.textContent = "";

    var countries = data.data.objects;

    if (!countries || countries.length == 0) {
        document.getElementById("status").textContent = "No country found.";
        return;
    }

    document.getElementById("status").textContent =
        countries.length + " country result(s) found";


    for (var i = 1; i <= countries.length; i++) {

        var country = countries[i-1];

        var newDiv = document.createElement("div");
        newDiv.classList.add("country");

        var capital = country.capitals?.[0];

        newDiv.innerHTML = `
            <img class="flag" src="${country.flag?.url_png || ""}"
                 alt="Country Flag">

            <h3>${country.names.common}</h3>

            <p><b>Capital:</b> ${capital?.name || "Not available"}</p>

            <p><b>Population:</b> ${country.population?.toLocaleString() ?? "Not available"}</p>

            <p><b>Region:</b> ${country.region || "Not available"}</p>

            <p><b>Area:</b> ${country.area?.kilometers?.toLocaleString() ?? "Not available"} km²</p>

            <button type="button">More Details</button>

            <div class="weather" hidden></div>
        `;

        // Weather button
        var button = newDiv.querySelector("button");
        var weatherBox = newDiv.querySelector(".weather");

        button.onclick = function(capital, weatherBox) {
            return function() {
                showWeather(capital, weatherBox, this);
            };
        }(capital, weatherBox);

        oldContent.appendChild(newDiv);
    }
}

function showWeather(capital, weatherBox, button) {

    if (weatherBox.hidden == false) {

        weatherBox.hidden = true;
        button.textContent = "More Details";
        return;
    }

    weatherBox.hidden = false;
    button.textContent = "Hide Weather";

    if (!capital || !capital.coordinates) {
        weatherBox.textContent = "Weather information is not available.";
        return;
    }

    var latitude = capital.coordinates.lat;
    var longitude = capital.coordinates.lng;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        weatherBox.textContent = "Location is not available.";
        return;
    }

    weatherBox.textContent = "Loading weather...";
    button.disabled = true;

    var url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&timezone=auto`;

    fetch(url)
    .then(res => {
        if (!res.ok) {
            throw new Error("Weather request failed.");
        }

        return res.json();
    })
    .then(data => displayWeather(data, capital.name, weatherBox))
    .catch(error => {
        weatherBox.textContent = "Unable to load weather information.";
    })
    .finally(() => {
        button.disabled = false;
    });
}

function displayWeather(data, capital, weatherBox) {

    weatherBox.innerHTML = `

        <h4>Weather in ${capital}</h4>

        <p><b>Temperature:</b>
        ${data.current.temperature_2m} °C</p>

        <p><b>Feels Like:</b>
        ${data.current.apparent_temperature} °C</p>

        <p><b>Humidity:</b>
        ${data.current.relative_humidity_2m}%</p>

        <p><b>Wind Speed:</b>
        ${data.current.wind_speed_10m} km/h</p>

    `;
}