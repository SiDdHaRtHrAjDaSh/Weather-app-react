export interface WeatherData {
  coordinates: {
    address: string;
    latitude: number;
    longitude: number;
  };
  next: {
    startTime: string;
    forecast: string;
    icon: string;
    values: {
      temperatureMax: number;
      temperatureMin: number;
      temperatureApparent: number;
      sunriseTime: string;
      sunsetTime: string;
      humidity: number;
      windSpeed: number;
      visibility: number;
      cloudCover: number;
      pressureSeaLevel: number;

    };
  }[];
}

export interface WeatherDataHourly {
  timelines: {
    intervals: {
      startTime: string;
      values: {
        temperature: number;
        humidity: number;
        windSpeed: number;
        windDirection: number;
        pressureSeaLevel: number;
      };
    }[];
  }[];
}


export interface Day {
  startTime: string;
  forecast: string;
  icon: string;
  values: {
    temperatureMax: number;
    temperatureMin: number;
    apparentTemperature: number;
    sunriseTime: string;
    sunsetTime: string;
    humidity: number;
    windSpeed: number;
    visibility: number;
    cloudCover: number;
  };
}
export type index = number;

export interface WeatherData {
  days: Day[];
}

export interface favouritesData {
  _id: string;
  city: string;
  state: string;
  __v: number;
}
export type favouritesDataArray = favouritesData[];
