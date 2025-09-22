import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WeatherDataHourly } from '../types';

/* Reference from chat gpt: lines: 10
  prompt: give me a way to implement redux data stores
*/
interface WeatherHourlyState {
  weatherDataHourly: WeatherDataHourly | null;
}

const initialState: WeatherHourlyState = {
  weatherDataHourly: null,
};

const weatherHourlySlice = createSlice({
  name: 'weatherHourly',
  initialState,
  reducers: {
    setWeatherDataHourly(state, action: PayloadAction<WeatherDataHourly>) {
      state.weatherDataHourly = action.payload;
    },
    clearWeatherDataHourly(state) {
      state.weatherDataHourly = null;
    },
  },
});

export const { setWeatherDataHourly, clearWeatherDataHourly } = weatherHourlySlice.actions;
export default weatherHourlySlice.reducer;
