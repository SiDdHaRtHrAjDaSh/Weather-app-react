const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());


// Weather codes
const weatherCodes = {
    "0": { "forecast": "Unknown", "icon": "unknown.svg" },
    "1000": { "forecast": "Clear", "icon": "clear_day.svg" },
    "1100": { "forecast": "Mostly Clear", "icon": "mostly_clear_day.svg" },
    "1101": { "forecast": "Partly Cloudy", "icon": "partly_cloudy_day.svg" },
    "1102": { "forecast": "Mostly Cloudy", "icon": "mostly_cloudy.svg" },
    "1001": { "forecast": "Cloudy", "icon": "cloudy.svg" },
    "2000": { "forecast": "Fog", "icon": "fog.svg" },
    "2100": { "forecast": "Light Fog", "icon": "fog_light.svg" },
    "4000": { "forecast": "Drizzle", "icon": "drizzle.svg" },
    "4001": { "forecast": "Rain", "icon": "rain.svg" },
    "4200": { "forecast": "Light Rain", "icon": "rain_light.svg" },
    "4201": { "forecast": "Heavy Rain", "icon": "rain_heavy.svg" },
    "5000": { "forecast": "Snow", "icon": "snow.svg" },
    "5001": { "forecast": "Flurries", "icon": "flurries.svg" },
    "5100": { "forecast": "Light Snow", "icon": "snow_light.svg" },
    "5101": { "forecast": "Heavy Snow", "icon": "snow_heavy.svg" },
    "6000": { "forecast": "Freezing Drizzle", "icon": "freezing_drizzle.svg" },
    "6001": { "forecast": "Freezing Rain", "icon": "freezing_rain.svg" },
    "6200": { "forecast": "Light Freezing Rain", "icon": "freezing_rain_light.svg" },
    "6201": { "forecast": "Heavy Freezing Rain", "icon": "freezing_rain_heavy.svg" },
    "7000": { "forecast": "Ice Pellets", "icon": "ice_pellets.svg" },
    "7101": { "forecast": "Heavy Ice Pellets", "icon": "ice_pellets_heavy.svg" },
    "7102": { "forecast": "Light Ice Pellets", "icon": "ice_pellets_light.svg" },
    "8000": { "forecast": "Thunderstorm", "icon": "thunderstorm.svg" }
};

mongoose.connect('mongodb+srv://srdash:Ai47N6eS4s9YXV8F@cluster0.gv6aa.mongodb.net/HW3?retryWrites=true&w=majority&appName=Cluster0', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log('Connected to MongoDB successfully');
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

const weatherDataSchema = new mongoose.Schema({
    city: {
        type: String,
        required: true
    },
    state: {
        type: String,
        required: true
    }
});

const WeatherDataModel = mongoose.model('favourites', weatherDataSchema);

async function saveData(city, state) {
    try {
        const existingData = await WeatherDataModel.findOne({ city, state });
        if (existingData) {
            console.log('Duplicate data found. Not saving to the database.');
            return;
        }
        const newData = new WeatherDataModel({
            city,
            state
        });
        const result = await newData.save();
        console.log('Data saved successfully:', result);
    } catch (err) {
        console.error('Error saving data:', err);
    }
}


async function checkIfExists(city, state) {
    try {
        const result = await WeatherDataModel.findOne({ city, state });
        if (result !== null) {
            return 'exists';
        }
        else {
            return 'notExists'
        }
    } catch (err) {
        console.error('Error checking data existence:', err);
        return false;
    }
}

async function getData() {
    try {
        const data = await WeatherDataModel.find();
        return data;

    } catch (err) {
        console.error('Could not retreive data from mongoDB:', err);
    }
}

async function deleteData(id) {
    try {
        const data = await WeatherDataModel.findByIdAndDelete(id);
        return data;

    } catch (err) {
        console.error('Could not retreive data from mongoDB:', err);
    }
}

async function deleteLocation(city, state) {
    try {
        const result = await WeatherDataModel.deleteOne({ city, state });
        return result;

    } catch (err) {
        console.error('Could not retreive data from mongoDB:', err);
    }
}

async function getGeoCodingData(city, state) {
    const address = `${city}, ${state}`;
    const apiKey = process.env.GOOGLE_API_KEY;
    const geocodeUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;

    try {
        const response = await fetch(geocodeUrl);
        if (!response.ok) {
            throw new Error(`Error- status code: ${response.status}`);
        }
        const data = await response.json();
        const location = data.results[0].geometry.location;
        const formattedAddress = data.results[0].formatted_address;
        return {
            latitude: location.lat,
            longitude: location.lng,
            address: formattedAddress
        };
    } catch (error) {
        console.error("Error fetching geocoding data:", error);
        return { error: error.message };
    }
}



async function getWeatherData(coordinates) {
    const apiKey = process.env.TMRW_API_KEY;
    const location = `${coordinates.latitude}%2C${coordinates.longitude}`;
    const baseUrl = `https://api.tomorrow.io/v4/timelines`;

    const dailyWeatherUrl = `${baseUrl}?location=${location}&fields=temperature,temperatureApparent,temperatureMin,temperatureMax,windSpeed,windDirection,humidity,pressureSeaLevel,uvIndex,weatherCode,precipitationProbability,precipitationType,sunriseTime,sunsetTime,visibility,moonPhase,cloudCover&units=imperial&timesteps=1d&startTime=now&endTime=nowPlus5d&timezone=America/Los_Angeles&apikey=${apiKey}`;

    try {
        const dailyWeatherResponse = await fetch(dailyWeatherUrl);

        if (!dailyWeatherResponse.ok) {
            throw new Error('Daily weather data could not be fetched');
        }


        const dailyWeatherData = await dailyWeatherResponse.json();

        const dailyIntervals = dailyWeatherData.data.timelines[0].intervals;


        dailyIntervals.forEach((interval) => {
            const weatherCode = String(interval.values.weatherCode);
            if (weatherCodes[weatherCode]) {
                interval.forecast = weatherCodes[weatherCode].forecast;
                interval.icon = weatherCodes[weatherCode].icon;
                interval.address = coordinates.address;
            }
        });

        return {
            current: {},
            next: dailyIntervals,
            coordinates: coordinates,
        };
    }
    catch (error) {
        console.error("Weather data could not be fetched", error);
        return null;
    }
}


app.get('/getweather', async (req, res) => {
    const { street, city, state, autoDetect, location, address } = req.query;

    let coordinates;
    if (autoDetect === "true") {
        const [lat, lng] = location.split(',');
        coordinates = {
            latitude: parseFloat(lat),
            longitude: parseFloat(lng),
            address: address
        };
    } else {
        coordinates = await getGeoCodingData(street, city, state);
    }

    const weatherData = await getWeatherData(coordinates);
    if (weatherData == null) {
        res.status(500).send("Error fetching weather data");
    }
    else {
        res.json(weatherData);
    }

});

app.get('/getweatherHourly', async (req, res) => {
    const { lat, long } = req.query;
    const apiKey = process.env.TMRW_API_KEY;
    const location = `${lat}%2C${long}`;
    console.log(location);
    const hourlyUrl = `https://api.tomorrow.io/v4/timelines?location=${location}&fields=temperature,temperatureApparent,temperatureMin,temperatureMax,windSpeed,windDirection,humidity,pressureSeaLevel,uvIndex,weatherCode,precipitationProbability,precipitationType,visibility,cloudCover&units=imperial&timesteps=1h&startTime=now&endTime=nowPlus5d&timezone=America/Los_Angeles&apikey=${apiKey}`;

    try {
        const response = await fetch(hourlyUrl);
        if (!response.ok) {
            throw new Error(`Request failed with status code ${response.status}`);
        }
        const data = await response.json();
        res.json(data.data);
    } catch (error) {
        console.error("Error fetching hourly weather data:", error);
        res.status(500).send("Error fetching hourly weather data");
    }
});

app.get('/getfavourites', async (req, res) => {

    try {
        const data = await getData();
        res.send(data);
    } catch (error) {
        console.error("Error fetching hourly weather data:", error);
        res.status(500).send("Error fetching hourly weather data");
    }
});

app.get('/deleteFavourite/:id', async (req, res) => {

    try {
        const id = req.params.id;
        const data = await deleteData(id);
        res.send(data);
    } catch (error) {
        console.error("Error fetching hourly weather data:", error);
        res.status(500).send("Error fetching hourly weather data");
    }
});

app.get('/deleteLocation', async (req, res) => {

    try {
        const { city, state } = req.query;
        if (!city || !state) {
            return res.status(400).send('City and state parameters are required');
        }
        deleteLocation(city, state);
        res.send("ok");
    } catch (error) {
        console.error("Error fetching hourly weather data:", error);
        res.status(500).send("Error fetching hourly weather data");
    }
});

app.get('/saveLocation', async (req, res) => {
    try {
        const { city, state } = req.query;
        if (!city || !state) {
            return res.status(400).send('City and state parameters are required');
        }
        saveData(city, state);
        res.send("ok");
    } catch (error) {
        console.error("Error fetching hourly weather data:", error);
        res.status(500).send("Error fetching hourly weather data");
    }
});

app.get('/checkLocation', async (req, res) => {
    try {
        const { city, state } = req.query;
        if (!city || !state) {
            return res.status(400).send('City and state parameters are required');
        }
        const exists = await checkIfExists(city, state);
        res.send(exists);
    } catch (error) {
        console.error("Error fetching hourly weather data:", error);
        res.status(500).send("Error fetching hourly weather data");
    }
});

app.get("/autocomplete", async (req, res) => {
    const { input } = req.query;
    const GOOGLE_API_KEY = 'AIzaSyBnMrVRvk8KfRdGEbb-cmekg3I4xBxpi8U';
    const AUTOCOMPLETE_API_ENDPOINT = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&key=${GOOGLE_API_KEY}&types=(cities)`;

    try {
        const resp = await fetch(AUTOCOMPLETE_API_ENDPOINT);
        const data = await resp.json();

        if (resp.ok) {
            res.json(data);
        } else {
            console.error("Error from API");
            res.status(500).json({ error: "Failed to fetch data from server side" });
        }
    } catch (error) {
        console.error("Error in Server");
        res.status(500).json({ error: "Server Error" });
    }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

getData();
