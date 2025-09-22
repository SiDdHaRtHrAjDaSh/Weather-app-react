import React, { useEffect, useState } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import windbarb from "highcharts/modules/windbarb";

/*
    Reference from Highcharts implementation guide and chatgpt
    Prompt: Give me an example implementation of highcharts on React 
*/
windbarb(Highcharts);

interface WeatherDataHourly {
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

interface MeteogramProps {
  weatherDataHourly: WeatherDataHourly | null;
  id: string;
}

const Meteogram: React.FC<MeteogramProps> = ({ weatherDataHourly, id }: any) => {
  const [options, setOptions] = useState<Highcharts.Options | null>(null);
  // @ts-ignore
  var temperatures: SeriesSplineDataOptions[] = [];
  // @ts-ignore
  var humidity: Highcharts.SeriesColumnDataOptions[] = [];

  var winds: { x: number; value: number; direction: number }[] = [];
  // @ts-ignore
  var pressures: Highcharts.SeriesLineDataOptions[] = [];

  useEffect(() => {
    if (weatherDataHourly?.timelines?.length) {
      
      pressures = [];
      humidity = [];
      winds = [];
      temperatures = [];
      
      parseYrData();
      setOptions(getChartOptions());
    }
  }, [weatherDataHourly]);

  useEffect(() => {
    if (options) {
      Highcharts.charts.forEach((chart) => {
        if (chart) {
          chart.redraw();
        }
      });
    }
  }, [options]);

  const getChartOptions = (): Highcharts.Options => {
    return {
      chart: {
        renderTo: id,
        marginBottom: 70,
        marginRight: 40,
        marginTop: 50,
        plotBorderWidth: 1,
        height: 400,
        alignTicks: false,
        scrollablePlotArea: {
          minWidth: 720,
        },
      },
      title: {
        text: "Hourly Weather (For Next 5 Days)",
        align: "center",
        style: {
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        },
      },
      tooltip: {
        shared: true,
        useHTML: true,
        headerFormat:
          "<small>{point.x:%A, %b %e, %H:%M}</small><br>" + "<b>{point.point.symbolName}</b><br>",
      },
      xAxis: [
        {
          type: "datetime",
          tickInterval: 2 * 36e5,
          minorTickInterval: 36e5,
          tickLength: 0,
          gridLineWidth: 1,
          gridLineColor: "rgba(128, 128, 128, 0.1)",
          offset: 30,
          labels: { format: "{value:%H}" },
          crosshair: true,
        },
        {
          linkedTo: 0,
          type: "datetime",
          tickInterval: 24 * 3600 * 1000,
          labels: {
            format: '{value:<span style="font-size: 12px; font-weight: bold">%a</span> %b %e}',
            align: "left",
            x: 3,
            y: 8,
          },
          opposite: true,
          tickLength: 20,
          gridLineWidth: 1,
        },
      ],
      yAxis: [
        {
          title: {
            text: "",
            style: {
              fontSize: "14px",
              color: "black",
            },
          },
          labels: { format: "{value}°", style: { fontSize: "10px" }, x: -3 },
          maxPadding: 0.3,
          minRange: 8,
          tickInterval: 1,
          gridLineColor: "rgba(128, 128, 128, 0.1)",
          plotLines: [],
        },
        {
          labels: { enabled: false },
          title: {
            text: null,
          },
          gridLineWidth: 0,
          tickLength: 0,
          minRange: 10,
          min: 0,
        },
        {
          allowDecimals: false,
          title: {
            text: "inHg",
            offset: 0,
            align: "high",
            rotation: 0,
            style: { fontSize: "10px", color: "#e9a639" },
            textAlign: "left",
            x: 3,
          },
          labels: { style: { fontSize: "8px", color: "#e9a639" }, y: 2, x: 3 },
          gridLineWidth: 0,
          opposite: true,
          showLastLabel: false,
        },
      ],
      series: [
        {
          name: "Temperature",
          data: temperatures,
          type: "spline",
          color: "#FF3333",
          connectNulls: false,
          marker: {
            enabled: false,
          },
          tooltip: {
            pointFormat:
              '<span style="color:{point.color}">\u25CF</span> {series.name}: <b>{point.y}°F</b><br/>',
          },
          zIndex: 1,
        },
        {
          name: "Humidity",
          data: humidity,
          type: "column",
          color: "#68CFE8",
          yAxis: 1,
          groupPadding: 0,
          pointPadding: 0,
          grouping: false,
          dataLabels: {
            enabled: true,
            filter: { operator: ">", property: "y", value: 0 },
            style: { fontSize: "10px", color: "#666" },
          },
          tooltip: { valueSuffix: " %" },
        },
        {
          name: "Air pressure",
          type: "line",
          color: "#e9a639",
          data: pressures,
          marker: {
            enabled: false,
          },
          dashStyle: "ShortDot",
          yAxis: 2,
          connectNulls: false,
          tooltip: {
            valueSuffix: " inHg",
          },
        },
        {
          name: "Wind",
          type: "windbarb",
          id: "windbarbs",
          color: "red",
          lineWidth: 1.5,
          data: winds,
          vectorLength: 18,
          yOffset: -15,
          tooltip: { valueSuffix: " mph" },
        },
      ],
      legend: { enabled: false },
    };
  };

  const parseYrData = () => {
    weatherDataHourly.timelines[0].intervals.forEach((interval: any, i: any) => {
      const x = Date.parse(interval.startTime);
      temperatures.push({
        x,
        y: interval.values.temperature,
      });
      humidity.push({
        x,
        y: interval.values.humidity,
      });
      if (i % 2 === 0) {
        winds.push({
          x,
          value: interval.values.windSpeed,
          direction: interval.values.windDirection,
        });
      }
      pressures.push({
        x,
        y: interval.values.pressureSeaLevel,
      });
    });
  };

  return (
    options && (
      <HighchartsReact
        key={JSON.stringify(options)}
        highcharts={Highcharts}
        options={options}
        containerProps={{ id: id }}
      />
    )
  );


};

export default Meteogram;