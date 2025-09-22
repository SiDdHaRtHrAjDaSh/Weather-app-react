import React from 'react';
import { WeatherData } from './types';

interface WeatherTableProps {
  weatherData: WeatherData | null;
  onRowClick: (dayIndex: number) => void;
}

const WeatherTable: React.FC<WeatherTableProps> = ({ weatherData, onRowClick }) => {
  if (!weatherData) return null;

  return (
    <div className="mt-4 tableContainer table-responsive" >

      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Date</th>
            <th>Status</th>
            <th>Temp. High (°F)</th>
            <th>Temp. Low (°F)</th>
            <th>Wind Speed (mph)</th>
          </tr>
        </thead>
        <tbody>
          {weatherData.next.map((day, index) => (
            <tr key={index} >
              <td>{index + 1}</td>
              <td><a style={{
                color: 'blue',
                textDecoration: 'underline',
                cursor: 'pointer'
              }} onClick={() => onRowClick(index)}>{new Date(day.startTime).toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}</a></td>
              <td>
                <div style={{ display: "flex" }}>
                  <img
                    src={`./images/icons/${day.icon}`}
                    alt={day.forecast}
                    style={{ width: '24px', marginRight: '8px' }}
                  />
                  {day.forecast}
                </div>

              </td>
              <td>{day.values.temperatureMax}</td>
              <td>{day.values.temperatureMin}</td>
              <td>{day.values.windSpeed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default WeatherTable;
