import React, { useEffect, useRef } from 'react';
import { WeatherData } from './types';
import './DayDetails.css';

interface DayDetailsProps {
  weatherData: WeatherData | null;
  index: number;
  sendDay: (value: string) => void;
}

const DayDetails: React.FC<DayDetailsProps> = ({ weatherData, index, sendDay }) => {
  const mapRef = useRef<HTMLDivElement | null>(null);

  function convertTime(isoString: string): string {
    const date = new Date(isoString);
    const options: Intl.DateTimeFormatOptions = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    };
    return date.toLocaleTimeString('en-US', options);
  }

  useEffect(() => {
    function initMap(): void {
      if (mapRef.current && weatherData) {

        const map = new google.maps.Map(mapRef.current, {
          center: { lat: weatherData.coordinates.latitude, lng: weatherData.coordinates.longitude },
          zoom: 10,
        });
        const marker = new google.maps.Marker({
          position: { lat: weatherData.coordinates.latitude, lng: weatherData.coordinates.longitude },
          map: map,
          title: 'Weather Location',
        });
      }
    }
    if (window.google && google.maps) {
      initMap();
    }
  }, [weatherData]);

  function formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  if (!weatherData || !weatherData.next.length) return null;

  const day = weatherData.next[index] || weatherData.next[0];

  sendDay(formatDate(day.startTime));

  return (
    <div className="day-details mt-4">
      <h3 style={{ textAlign: 'center' }}></h3>
      <table className="table table-bordered table-striped">
        <tbody>
          <tr>
            <td style={{ width: '40%' }}><strong>Status</strong></td>
            <td>{day.forecast}</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Max Temperature</strong></td>
            <td>{day.values.temperatureMax}°F</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Min Temperature</strong></td>
            <td>{day.values.temperatureMin}°F</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Apparent Temperature</strong></td>
            <td>{day.values.temperatureApparent} °F</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Sun Rise Time</strong></td>
            <td>{convertTime(day.values.sunriseTime)}</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Sun Set Time</strong></td>
            <td>{convertTime(day.values.sunsetTime)}</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Humidity</strong></td>
            <td>{day.values.humidity}%</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Wind Speed</strong></td>
            <td>{day.values.windSpeed}mph</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Visibility</strong></td>
            <td>{day.values.visibility}mi</td>
          </tr>
          <tr>
            <td style={{ width: '40%' }}><strong>Cloud Cover</strong></td>
            <td>{day.values.cloudCover}%</td>
          </tr>
        </tbody>
      </table>

      <div id="map" ref={mapRef} style={{ height: '400px', marginTop: '20px' }}></div>
    </div>

  );
};

export default DayDetails;
