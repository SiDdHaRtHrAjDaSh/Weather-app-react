import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WeatherData } from '../types';

interface WeatherState {
  weatherData: WeatherData | null;
}

const initialState: WeatherState = {
  weatherData: null,
};

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    setWeatherData(state, action: PayloadAction<WeatherData>) {
      state.weatherData = action.payload;
    },
    clearWeatherData(state) {
      state.weatherData = null;
    },
  },
});

export const { setWeatherData, clearWeatherData } = weatherSlice.actions;

export default weatherSlice.reducer;
