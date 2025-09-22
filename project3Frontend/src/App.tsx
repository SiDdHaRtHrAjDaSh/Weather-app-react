import React from 'react';
import { Provider } from 'react-redux';
import store from './store';
import WeatherForm from './WeatherForm';

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <div className="App">
        <WeatherForm />
      </div>
    </Provider>
  );
};

export default App;
