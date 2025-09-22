import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import HighchartsMore from 'highcharts/highcharts-more';
import { WeatherData } from './types';

HighchartsMore(Highcharts);
interface WeatherChartProps {
  weatherData: WeatherData | null;
}

const WeatherChart: React.FC<WeatherChartProps> = ({ weatherData }) => {
  if (!weatherData) return null;

  /*
      Reference from chatgpt Lines: 5
      Prompt: How do I map temperatures to max and min from the weather Data json 
  */
  const dates = weatherData.next.map(day => new Date(day.startTime).toLocaleDateString("en-US", { month: 'short', day: 'numeric' }));
  const temperatureMax = weatherData.next.map(day => day.values.temperatureMax);
  const temperatureMin = weatherData.next.map(day => day.values.temperatureMin);

  const options = {
    chart: {
      type: 'arearange',
    },
    title: {
      text: 'Temperature Ranges (Min, Max)'
    },
    xAxis: {
      categories: dates,
    },
    yAxis: {
      title: {
        text: ''
      }
    },
    tooltip: {
      shared: true,
      valueSuffix: '°F'
    },
    series: [{
      name: '',
      data: temperatureMin.map((min, index) => [min, temperatureMax[index]]),
      color: '#ffa500',
      lineColor: '#0080ff',
      fillOpacity: 0.3,
      marker: {
        enabled: true,
        radius: 3
      },
      states: {
        hover: {
          lineWidth: 2
        }
      }
    }]
  };

  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={options}
    />
  );
};

export default WeatherChart;
