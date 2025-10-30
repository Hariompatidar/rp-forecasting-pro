import React, { useRef } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

interface Coordinate {
  name: string;
  lat: number;
  lon: number;
  description?: string;
}

const Home: React.FC = () => {
  const chartRef = useRef<HighchartsReact.RefObject>(null);

  // Sample coordinates from different Indian cities
  const indiaCoordinates: Coordinate[] = [
    { name: 'Mumbai', lat: 19.0760, lon: 72.8777, description: 'Financial Capital' },
    { name: 'Delhi', lat: 28.7041, lon: 77.1025, description: 'National Capital' },
    { name: 'Bangalore', lat: 12.9716, lon: 77.5946, description: 'IT Hub' },
    { name: 'Chennai', lat: 13.0827, lon: 80.2707, description: 'Gateway to South' },
    { name: 'Kolkata', lat: 22.5726, lon: 88.3639, description: 'Cultural Capital' },
    { name: 'Hyderabad', lat: 17.3850, lon: 78.4867, description: 'Pearl City' },
    { name: 'Pune', lat: 18.5204, lon: 73.8567, description: 'Oxford of East' },
    { name: 'Ahmedabad', lat: 23.0225, lon: 72.5714, description: 'Manchester of India' },
    { name: 'Jaipur', lat: 26.9124, lon: 75.7873, description: 'Pink City' },
    { name: 'Kochi', lat: 9.9312, lon: 76.2673, description: 'Queen of Arabian Sea' },
    { name: 'Chandigarh', lat: 30.7333, lon: 76.7794, description: 'City Beautiful' },
    { name: 'Indore', lat: 22.7196, lon: 75.8577, description: 'Cleanest City' }
  ];

  // Convert coordinates to Highcharts format
  const mapData = indiaCoordinates.map((coord, index) => ({
    name: coord.name,
    lat: coord.lat,
    lon: coord.lon,
    description: coord.description,
    color: getColorByIndex(index)
  }));

  function getColorByIndex(index: number): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
      '#F8C471', '#82E0AA'
    ];
    return colors[index % colors.length];
  }

  // Remove the complex map loading useEffect for now

  const chartOptions: Highcharts.Options = {
    chart: {
      type: 'scatter',
      backgroundColor: '#f8f9fa',
      height: 600,
      spacing: [20, 20, 20, 20]
    },
    title: {
      text: 'India Map with Key Cities',
      style: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: '#2c3e50'
      }
    },
    subtitle: {
      text: 'Interactive map showing major cities across India',
      style: {
        fontSize: '14px',
        color: '#7f8c8d'
      }
    },
    xAxis: {
      title: {
        text: 'Longitude'
      },
      min: 68,
      max: 97,
      gridLineWidth: 1,
      gridLineColor: '#e0e0e0'
    },
    yAxis: {
      title: {
        text: 'Latitude'
      },
      min: 6,
      max: 38,
      gridLineWidth: 1,
      gridLineColor: '#e0e0e0'
    },
    legend: {
      layout: 'vertical',
      align: 'left',
      verticalAlign: 'bottom'
    },
    plotOptions: {
      scatter: {
        marker: {
          radius: 8,
          lineWidth: 2,
          lineColor: '#FFFFFF'
        },
        dataLabels: {
          enabled: true,
          format: '{point.name}',
          style: {
            fontSize: '10px',
            fontWeight: 'bold',
            color: '#2c3e50',
            textOutline: '1px contrast'
          }
        }
      }
    },
    series: [
      {
        type: 'scatter',
        name: 'Indian Cities',
        data: mapData,
        tooltip: {
          pointFormat: '<b>{point.name}</b><br/>' +
                      'Latitude: {point.lat}<br/>' +
                      'Longitude: {point.lon}<br/>' +
                      'Description: {point.description}'
        }
      }
    ],
    credits: {
      enabled: false
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              India Map Dashboard
            </h1>
            <p className="text-gray-600">
              Explore major cities across India with interactive markers
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Map Container */}
            <div className="lg:col-span-3">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <HighchartsReact
                  ref={chartRef}
                  highcharts={Highcharts}
                  options={chartOptions}
                />
              </div>
            </div>

            {/* Cities List */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Featured Cities
                </h3>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {indiaCoordinates.map((city, index) => (
                    <div
                      key={city.name}
                      className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: getColorByIndex(index) }}
                      ></div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-800">{city.name}</h4>
                        <p className="text-sm text-gray-600">{city.description}</p>
                        <p className="text-xs text-gray-500">
                          {city.lat.toFixed(4)}, {city.lon.toFixed(4)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-800">Total Cities</h4>
              <p className="text-2xl font-bold text-blue-600">{indiaCoordinates.length}</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-semibold text-green-800">States Covered</h4>
              <p className="text-2xl font-bold text-green-600">12+</p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-semibold text-purple-800">Interactive Map</h4>
              <p className="text-2xl font-bold text-purple-600">✓</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
