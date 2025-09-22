import { configureStore } from '@reduxjs/toolkit';
import weatherReducer from './weatherSlice';
import weatherHourlyReducer from './weatherHourlySlice';

const store = configureStore({
  reducer: {
    weather: weatherReducer,
    weatherHourly: weatherHourlyReducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
