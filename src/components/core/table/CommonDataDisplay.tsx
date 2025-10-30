import React, { useMemo, useEffect } from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import CommonTable, { CommonColumnConfig } from './CommonTable';
import Tabs from '../../common/Tabs';
import Spinner from '../../common/Spinner';
import { TrendingUp, Activity, BarChart3, PieChart } from 'lucide-react';

// Import Highcharts modules for export functionality
import 'highcharts/modules/exporting';
import 'highcharts/modules/export-data';
import { parseISO } from 'date-fns';

// Timezone offset constants for better performance
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds

export interface DataDisplayProps {
  data: any[];
  columns: CommonColumnConfig[];
  loading?: boolean;
  chartType?: 'line' | 'area' | 'bar' | 'pie';
  height?: number;
  maxHeight?: number;
  showTabs?: boolean;
  defaultView?: 'chart' | 'table';
  onViewChange?: (view: 'chart' | 'table') => void;
  tableProps?: {
    page?: number;
    pageSize?: number;
    onPageChange?: (page: number, pageSize: number) => void;
    onRowClick?: (row: any) => void;
    entityKey?: string;
    filterFields?: any[];
    filters?: any;
    onFiltersChange?: (filters: any) => void;
    onApplyFilters?: () => void;
    onClearFilters?: () => void;
    onColumnsChange?: (columns: CommonColumnConfig[]) => void;
    onResetColumns?: () => void;
    toolbar?: React.ReactNode;
  };
  className?: string;
  instanceId?: string; // Add instance ID for independent state management
  title?: string;
  yAxisTitle?: string;
  showChartTypeControls?: boolean; // New prop to control chart type buttons visibility
  forceChartType?: 'line' | 'area' | 'bar' | 'pie'; // Force a specific chart type
  allowedChartTypes?: ('line' | 'area' | 'bar' | 'pie')[]; // Control which chart types are available
}

const CommonDataDisplay: React.FC<DataDisplayProps> = ({
  data,
  columns,
  loading = false,
  chartType: initialChartType = 'line',
  height = 400,
  maxHeight = 600,
  showTabs = true,
  defaultView = 'chart',
  onViewChange,
  tableProps = {},
  className = '',
  instanceId = 'default',
  title = '',
  yAxisTitle = 'Value',
  showChartTypeControls = true, // Default to showing chart type controls
  forceChartType, // New prop to force a specific chart type
  allowedChartTypes = ['line', 'area', 'bar', 'pie'] // Default to all chart types
}) => {
  // Use instanceId to create unique state keys
  const stateKey = `view-state-${instanceId}`;
  const chartTypeStateKey = `chart-type-${instanceId}`;
  
  const [currentView, setCurrentView] = React.useState<'chart' | 'table'>(() => {
    // Try to get saved state from localStorage
    const saved = localStorage.getItem(stateKey);
    return saved ? (saved as 'chart' | 'table') : defaultView;
  });
  
  // Internal chart type state - each component manages its own
  const [chartType, setChartType] = React.useState<'line' | 'area' | 'bar' | 'pie'>(() => {
    // If forceChartType is provided, use it; otherwise try to get saved chart type from localStorage
    if (forceChartType) {
      return forceChartType;
    }
    const saved = localStorage.getItem(chartTypeStateKey);
    return saved ? (saved as 'line' | 'area' | 'bar' | 'pie') : allowedChartTypes.length > 0 ? allowedChartTypes[0] : initialChartType;
  });
  
  const [isDarkMode, setIsDarkMode] = React.useState(false);

  // Initialize Highcharts modules on component mount
  useEffect(() => {
    if (typeof Highcharts === 'object') {
      // Set global Highcharts options to remove watermark
      Highcharts.setOptions({
        accessibility: {
          enabled: false
        },
        credits: {
          enabled: false
        }
      });
      
      // Initialize modules directly - this is the most reliable approach
      try {
        // These modules are already imported at the top, just need to initialize
        if (typeof require !== 'undefined') {
          require('highcharts/modules/exporting')(Highcharts);
          require('highcharts/modules/export-data')(Highcharts);
        }
      } catch (error) {
        // If require fails, try alternative approach
        console.warn('Highcharts modules loading failed, trying alternative method:', error);
        try {
          // Alternative: check if modules are already loaded
          if (!(Highcharts as any).seriesTypes?.area) {
            console.warn('Highcharts modules may not be properly loaded');
          }
        } catch (e) {
          console.warn('Highcharts modules check failed:', e);
        }
      }
    }
  }, []);

  // Check for dark mode from document or localStorage
  React.useEffect(() => {
    const checkDarkMode = () => {
      const isDark = document.documentElement.classList.contains('dark') || 
                    localStorage.theme === 'dark' ||
                    (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
      setIsDarkMode(isDark);
    };
    
    checkDarkMode();
    
    // Listen for theme changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    
    return () => observer.disconnect();
  }, []);

  const tabs = [
    { key: 'chart', label: 'Chart' },
    { key: 'table', label: 'Table' }
  ];

  const handleViewChange = (view: string) => {
    const newView = view as 'chart' | 'table';
    setCurrentView(newView);
    // Save state to localStorage
    localStorage.setItem(stateKey, newView);
    onViewChange?.(newView);
  };

  const handleChartTypeChange = (newChartType: 'line' | 'area' | 'bar' | 'pie') => {
    setChartType(newChartType);
    // Save chart type to localStorage
    localStorage.setItem(chartTypeStateKey, newChartType);
    
    // Force chart refresh to fix x-axis display issues
    setTimeout(() => {
      if (chartRef.current && chartRef.current.chart) {
        chartRef.current.chart.redraw();
      }
    }, 100);
  };

  // Prepare chart data with proper timestamp formatting
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }

    // Process data to ensure proper formatting
    return data.map((item) => {
      const processedItem = { ...item };
      
      // Format timestamp for display - optimized timezone handling
      if (item.timestamp) {
        try {
          const date = typeof item.timestamp === 'string' ? parseISO(item.timestamp) : new Date(item.timestamp);
          // add +530 hours in the date
          // date.setHours(date.getHours() + 5, date.getMinutes() + 30, date.getSeconds(), date.getMilliseconds());
          // processedItem.timestamp = date.getTime() + 5.5 * 60 * 60 * 1000; 
          processedItem.timestamp = date.getTime() + 19800000;
          // processedItem.timestamp = date.getTime();
        } catch (error) {
          processedItem.timestamp = new Date(item.timestamp).getTime();
        }
      }

      // Ensure numeric values are properly typed
      columns.forEach(col => {
        if (col.field !== 'timestamp' && item[col.field] !== undefined) {
          const value = parseFloat(item[col.field]);
          if (!isNaN(value)) {
            processedItem[col.field] = value;
          }
        }
      });

      return processedItem;
    });
  }, [data, columns]);

  // Get numeric columns for chart (exclude timestamp)
  const numericColumns = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    const numericCols = columns.filter(col => {
      if (col.field === 'timestamp') return false;
      
      // Check if the column contains numeric data (including string numbers)
      return data.some(row => {
        const value = row[col.field];
        if (value === null || value === undefined) return false;
        
        // Check if it's already a number
        if (typeof value === 'number' && !isNaN(value)) return true;
        
        // Check if it can be converted to a number
        if (typeof value === 'string') {
          const numValue = parseFloat(value);
          return !isNaN(numValue);
        }
        
        return false;
      });
    });

    return numericCols;
  }, [columns, data]);

  // Highcharts configuration
  const chartOptions = useMemo(() => {
    // Move chartColors inside useMemo to fix the warning
    const chartColors = [
      '#2563eb', '#dc2626', '#16a34a', '#ea580c', '#7c3aed',
      '#0891b2', '#be185d', '#84cc16', '#f59e0b', '#6366f1'
    ];

    // Handle pie chart differently
    if (chartType === 'pie') {
      // For pie charts, we need to format data differently
      const pieData = chartData.map((item, index) => {
        const name = item.name || item.entity_name || `Item ${index + 1}`;
        const value = numericColumns.length > 0 ? parseFloat(item[numericColumns[0].field]) : 0;
        return {
          name: name,
          y: isNaN(value) ? 0 : value,
          color: chartColors[index % chartColors.length]
        };
      });

      return {
        chart: {
          type: 'pie',
          height: height - 40,
          backgroundColor: isDarkMode ? '#212121' : '#ffffff',
          style: {
            fontFamily: 'inherit'
          },
          spacing: [10, 10, 10, 10],
          reflow: true
        },
        title: {
          text: title || null
        },
        plotOptions: {
          pie: {
            allowPointSelect: true,
            cursor: 'pointer',
            dataLabels: {
              enabled: true,
              format: '<b>{point.name}</b>: {point.percentage:.1f}%',
              style: {
                color: isDarkMode ? '#ffffff' : '#374151',
                textOutline: 'none'
              }
            },
            showInLegend: true,
            point: {
              events: {
                mouseOver: function(this: any) {
                  this.series.chart.tooltip.refresh(this);
                }
              }
            }
          }
        },
        tooltip: {
          pointFormat: '{series.name}: <b>{point.y:.2f}</b> ({point.percentage:.1f}%)',
          backgroundColor: isDarkMode ? '#212121' : '#ffffff',
          borderColor: isDarkMode ? '#6b7280' : '#d1d5db',
          style: {
            color: isDarkMode ? '#f9fafb' : '#111827'
          }
        },
        legend: {
          enabled: true,
          align: 'center',
          verticalAlign: 'bottom',
          layout: 'horizontal',
          itemStyle: {
            color: isDarkMode ? '#d1d5db' : '#374151'
          },
          itemHoverStyle: {
            color: isDarkMode ? '#f9fafb' : '#111827'
          }
        },
        series: [{
          name: numericColumns.length > 0 ? numericColumns[0].headerName : 'Value',
          data: pieData,
          type: 'pie'
        }],
        credits: {
          enabled: false
        },
        exporting: {
          enabled: true,
          buttons: {
            contextButton: {
              menuItems: [
                'viewFullscreen',
                'printChart',
                'separator',
                'downloadPNG',
                'downloadJPEG',
                'downloadPDF',
                'downloadSVG',
                'separator',
                'downloadCSV',
                'downloadXLS'
              ],
              symbol: 'menu',
              symbolStroke: isDarkMode ? '#d1d5db' : '#374151',
              symbolFill: isDarkMode ? '#374151' : '#ffffff',
              symbolStrokeWidth: 2,
              theme: {
                fill: isDarkMode ? '#374151' : '#ffffff',
                stroke: isDarkMode ? '#6b7280' : '#d1d5db',
                states: {
                  hover: {
                    fill: isDarkMode ? '#4b5563' : '#f9fafb',
                    stroke: isDarkMode ? '#9ca3af' : '#6b7280'
                  }
                }
              }
            }
          },
          chartOptions: {
            chart: {
              backgroundColor: isDarkMode ? '#1f2937' : '#ffffff'
            }
          }
        },
        accessibility: {
          enabled: false,
          announceNewData: {
            announcementFormatter: function(): boolean {
              return false;
            }
          },
          description: '',
          screenReaderSection: {
            beforeChartFormat: '',
            afterChartFormat: ''
          }
        },
        lang: {
          accessibility: {
            chartContainerLabel: '',
            screenReaderRegionLabel: ''
          },
          noData: 'No data available',
          loading: 'Loading...',
          months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
          weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          rangeSelectorFrom: '',
          rangeSelectorTo: '',
          rangeSelectorZoom: '',
          downloadPNG: 'Download PNG image',
          downloadJPEG: 'Download JPEG image',
          downloadPDF: 'Download PDF document',
          downloadSVG: 'Download SVG vector image',
          downloadCSV: 'Download CSV',
          downloadXLS: 'Download XLS',
          viewData: 'View data table',
          printChart: 'Print chart',
          viewFullscreen: 'View in full screen'
        }
      };
    }

    // Handle other chart types (line, area, bar)
    const series = numericColumns.map((col, index) => {
      let seriesData;
      
      if (chartType === 'bar') {
        // For bar charts, use simple array of values
        seriesData = chartData.map(item => {
          const value = parseFloat(item[col.field]);
          return isNaN(value) ? 0 : value;
        });
      } else {
        // For line/area charts, use [timestamp, value] format
        seriesData = chartData.map(item => {
          const timestamp = item.timestamp;
          const value = parseFloat(item[col.field]);
          
          // Use the already processed timestamp (no need to convert again)
          const timeValue = typeof timestamp === 'number' ? timestamp : Date.now();
          
          return [timeValue, isNaN(value) ? 0 : value];
        }).filter(point => point[1] !== null && point[1] !== undefined);
      }

      // Determine color based on field name
      let seriesColor = chartColors[index % chartColors.length];
      if (col.field === 'actual_energy') {
        seriesColor = '#16a34a'; // Green for actual energy
      } else if (col.field === 'energy') {
        seriesColor = '#2563eb'; // Blue for forecasted energy
      }

      return {
      name: col.headerName,
        data: seriesData,
        color: seriesColor,
        type: chartType === 'area' ? 'area' : chartType === 'bar' ? 'column' : 'line',
      lineWidth: 2,
        fillOpacity: chartType === 'area' ? 0.3 : undefined,
        fillColor: chartType === 'area' ? {
          linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
          stops: [
            [0, Highcharts.color(seriesColor).setOpacity(0.7).get('rgba')],
            [1, Highcharts.color(seriesColor).setOpacity(0.1).get('rgba')]
          ]
        } : undefined,
      marker: {
          enabled: true,
          radius: 4,
        states: {
          hover: {
            enabled: true,
              radius: 6
          }
        }
      },
      states: {
        hover: {
          lineWidth: 3
        }
        },
        point: {
          events: {
            mouseOver: function(this: any) {
              // Store entity name in point options for tooltip access
              if (this.options && chartData[this.index] && chartData[this.index].entity_name) {
                this.options.entity_name = chartData[this.index].entity_name;
              }
            }
          }
        }
      };
    });

    return {
      chart: {
        type: chartType === 'bar' ? 'column' : 'line',
        height: height - 40, // Adjust height for controls
        backgroundColor: isDarkMode ? '#212121' : '#ffffff',
        style: {
          fontFamily: 'inherit'
        },
        zoomType: chartType === 'bar' ? 'xy' : 'x',
        panning: {
          enabled: true,
          type: chartType === 'bar' ? 'xy' : 'x'
        },
        panKey: 'shift',
        spacing: [10, 10, 10, 10],
        reflow: true
      },
      title: {
        text: title || null
      },
      xAxis: {
        type: chartType === 'bar' ? 'category' : 'datetime',
        title: {
          text: null
        },
        categories: chartType === 'bar' ? chartData.map(item => {
          if (item.date) {
            return item.date;
          }
          else if (item.name) {
            return item.name;
          }
          else if (item.timestamp) {
            try {
              const date = new Date(item.timestamp);
              return date.toLocaleDateString('en-IN', {
                month: 'short',
                day: 'numeric'
              });
            } catch {
              return item.timestamp;
            }
          }
          return item.timestamp;
        }) : undefined,
        dateTimeLabelFormats: chartType !== 'bar' ? {
          millisecond: '%H:%M:%S.%L',
          second: '%H:%M:%S',
          minute: '%H:%M',
          hour: '%H:%M',
          day: '%b %e',
          week: '%b %e',
          month: '%b %Y',
          year: '%Y'
        } : undefined,
        labels: {
          style: {
            color: isDarkMode ? '#ffffff' : '#374151'
          }
        },
        lineColor: isDarkMode ? '#404040' : '#d1d5db',
        tickColor: isDarkMode ? '#404040' : '#d1d5db'
      },
      yAxis: {
        title: {
          text: yAxisTitle || null
        },
        labels: {
          style: {
            color: isDarkMode ? '#ffffff' : '#374151'
          }
        },
        gridLineColor: isDarkMode ? '#404040' : '#e5e7eb'
      },
      tooltip: {
        shared: true,
        crosshairs: true,
        xDateFormat: '%Y-%m-%d %H:%M:%S',
        backgroundColor: isDarkMode ? '#212121' : '#ffffff',
        borderColor: isDarkMode ? '#6b7280' : '#d1d5db',
        style: {
          color: isDarkMode ? '#f9fafb' : '#111827'
        },
        followPointer: true,
        hideEmpty: false,
        useHTML: true,
        formatter: function(this: any) {
          if (!this.points || this.points.length === 0) return false;
          
          // Format the timestamp properly
          const timestamp = this.x;
          let formattedDate = '';
          
          if (typeof timestamp === 'number') {
            // Check if it's an index (for entity names) or a timestamp
            if (timestamp < 1000 && timestamp >= 0) {
              // It's likely an index, try to get the entity name from the data
              const series = this.series;
              const chart = series.chart;
              const dataIndex = Math.round(timestamp);
              
              // Try to get entity name from the original data
              if (chart && chart.series && chart.series[0] && chart.series[0].data) {
                const point = chart.series[0].data[dataIndex];
                if (point && point.options && point.options.entity_name) {
                  formattedDate = point.options.entity_name;
                } else {
                  formattedDate = `Entity ${dataIndex + 1}`;
                }
              } else {
                formattedDate = `Entity ${dataIndex + 1}`;
              }
            } else {
              // It's a timestamp, convert to date and time
              const date = new Date(timestamp);
              formattedDate = date.toLocaleString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
              });
            }
          } else {
            formattedDate = timestamp;
          }
          
          let html = `<div style="font-weight: bold; margin-bottom: 5px;">${formattedDate}</div>`;
          this.points.forEach((point: any) => {
            const color = point.color || '#000';
            const value = typeof point.y === 'number' ? point.y.toFixed(2) : point.y;
            html += `<div style="display: flex; align-items: center; margin: 2px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; background-color: ${color}; margin-right: 5px;"></span>
              <span style="font-weight: bold;">${point.series.name}:</span>
              <span style="margin-left: 5px;">${value}</span>
            </div>`;
          });
          return html;
        }
      },
      legend: {
        enabled: true,
        align: 'center',
        verticalAlign: 'top',
        layout: 'horizontal',
        itemStyle: {
          color: isDarkMode ? '#d1d5db' : '#374151'
        },
        itemHoverStyle: {
          color: isDarkMode ? '#f9fafb' : '#111827'
        }
      },
      plotOptions: {
        series: {
          animation: false, // Disable animation for better performance with large datasets
          turboThreshold: 0, // Disable turbo mode to show all points
          stickyTracking: false, // Better tooltip tracking
          point: {
            events: {
              click: function() {
                // console.log('Point clicked:', this);
              }
            }
          }
        },
        line: {
          enableMouseTracking: true,
          stickyTracking: false
        }
      },
      series: series,
      credits: {
        enabled: false
      },
      exporting: {
        enabled: true,
        buttons: {
          contextButton: {
            menuItems: [
              'viewFullscreen',
              'printChart',
              'separator',
              'downloadPNG',
              'downloadJPEG',
              'downloadPDF', 
              'downloadSVG',
              'separator',
              'downloadCSV',
              'downloadXLS'
            ],
            symbol: 'menu',
            symbolStroke: isDarkMode ? '#d1d5db' : '#374151',
            symbolFill: isDarkMode ? '#374151' : '#ffffff',
            symbolStrokeWidth: 2,
            theme: {
              fill: isDarkMode ? '#374151' : '#ffffff',
              stroke: isDarkMode ? '#6b7280' : '#d1d5db',
              states: {
                hover: {
                  fill: isDarkMode ? '#4b5563' : '#f9fafb',
                  stroke: isDarkMode ? '#9ca3af' : '#6b7280'
                }
              }
            }
          }
        },
        chartOptions: {
          chart: {
            backgroundColor: isDarkMode ? '#1f2937' : '#ffffff'
          }
        }
      },
      rangeSelector: {
        enabled: false
      },
      navigator: {
        enabled: false
      },
      scrollbar: {
        enabled: false
      },
      accessibility: {
        enabled: false,
        announceNewData: {
          announcementFormatter: function(): boolean {
            return false;
          }
        },
        description: '',
        screenReaderSection: {
          beforeChartFormat: '',
          afterChartFormat: ''
        }
      },
      lang: {
        accessibility: {
          chartContainerLabel: '',
          screenReaderRegionLabel: ''
        },
        noData: 'No data available',
        loading: 'Loading...',
        months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        rangeSelectorFrom: '',
        rangeSelectorTo: '',
        rangeSelectorZoom: '',
        downloadPNG: 'Download PNG image',
        downloadJPEG: 'Download JPEG image',
        downloadPDF: 'Download PDF document',
        downloadSVG: 'Download SVG vector image',
        downloadCSV: 'Download CSV',
        downloadXLS: 'Download XLS',
        viewData: 'View data table',
        printChart: 'Print chart',
        viewFullscreen: 'View in full screen'
      }
    };
  }, [chartData, numericColumns, chartType, height, isDarkMode, title, yAxisTitle]);

  const chartRef = React.useRef<HighchartsReact.RefObject>(null);
  const chartContainerRef = React.useRef<HTMLDivElement>(null);

  // Handle wheel events to prevent page scrolling when zooming
  React.useEffect(() => {
    const chartContainer = chartContainerRef.current;
    if (!chartContainer) return;

    const handleWheel = (e: WheelEvent) => {
      // Only prevent default if we're actually zooming the chart
      if (chartRef.current && chartRef.current.chart) {
        e.preventDefault();
        e.stopPropagation();
        
        const chart = chartRef.current.chart;
        if (chart && chart.xAxis && chart.xAxis[0]) {
          const xAxis = chart.xAxis[0];
          if (xAxis.max !== undefined && xAxis.min !== undefined) {
            const zoom = e.deltaY > 0 ? 0.8 : 1.2;
            
            const range = xAxis.max - xAxis.min;
            const newRange = range * zoom;
            
            // Set zoom limitations
            const totalDataRange = (chart.xAxis[0] as any).dataMax - (chart.xAxis[0] as any).dataMin;
            const minZoomRange = totalDataRange * 0.01; // Minimum 1% of total data
            const maxZoomRange = totalDataRange * 1;  // Maximum 100% of total data
            
            const limitedRange = Math.max(minZoomRange, Math.min(maxZoomRange, newRange));
            
            const centerPoint = (xAxis.max + xAxis.min) / 2;
            const newMin = centerPoint - limitedRange / 2;
            const newMax = centerPoint + limitedRange / 2;
            
            // Ensure we don't go beyond data boundaries
            const finalMin = Math.max((chart.xAxis[0] as any).dataMin, newMin);
            const finalMax = Math.min((chart.xAxis[0] as any).dataMax, newMax);
            
            xAxis.setExtremes(finalMin, finalMax);
          }
        }
      }
    };

    // Add event listener with passive: false to allow preventDefault
    chartContainer.addEventListener('wheel', handleWheel, { passive: false });

    // Cleanup function
    return () => {
      chartContainer.removeEventListener('wheel', handleWheel);
    };
  }, [chartData]); // Re-run when chart data changes

  // Additional effect to handle touch events for mobile
  React.useEffect(() => {
    const chartContainer = chartContainerRef.current;
    if (!chartContainer) return;

    const handleTouchStart = (e: TouchEvent) => {
      // Prevent default touch behavior that might cause scrolling
      if (chartRef.current && chartRef.current.chart) {
        e.preventDefault();
      }
    };

    chartContainer.addEventListener('touchstart', handleTouchStart, { passive: false });

    return () => {
      chartContainer.removeEventListener('touchstart', handleTouchStart);
    };
  }, [chartData]);


  const renderChart = () => {
    if (!data || data.length === 0) {
      return (
        <div className="flex items-center justify-center h-full text-neutral-500 dark:text-neutral-400">
          No data available for chart
        </div>
      );
    }

    return (
      <div className="relative">
        {/* Chart Container */}
        <div 
          className="chart-container"
          style={{ 
            height: height - 40,
            position: 'relative',
            overflow: 'hidden', // Hide overflow to prevent scrollbars
            touchAction: 'none', // Prevent touch scrolling on mobile
            userSelect: 'none' // Prevent text selection during zoom
          }}
          ref={chartContainerRef}
        >
          <HighchartsReact
            highcharts={Highcharts}
            options={chartOptions}
            ref={chartRef}
            key={`${chartType}-${chartData.length}`}
          />
        </div>
      </div>
    );
  };


  const renderTable = () => {
    return (
      <div style={{ height: height - 40, overflow: 'hidden' }}>
        <CommonTable
          data={data}
          columns={columns}
          defaultColumns={columns}
          filterFields={tableProps.filterFields || []}
          filters={tableProps.filters || {}}
          onFiltersChange={tableProps.onFiltersChange || (() => {})}
          onApplyFilters={tableProps.onApplyFilters || (() => {})}
          onClearFilters={tableProps.onClearFilters || (() => {})}
          entityKey={tableProps.entityKey || "data"}
          loading={loading}
          page={tableProps.page || 1}
          pageSize={tableProps.pageSize || 100}
          onPageChange={tableProps.onPageChange || (() => {})}
          onColumnsChange={tableProps.onColumnsChange || (() => {})}
          onResetColumns={tableProps.onResetColumns || (() => {})}
          toolbar={tableProps.toolbar}
          onRowClick={tableProps.onRowClick || (() => {})}
        />
      </div>
    );
  };

  return (
    <div className={`bg-white dark:bg-neutral-800 rounded-lg ${className}`}>
      {showTabs && (
        <div className="p-2 border-b border-neutral-200 dark:border-neutral-700">
          <div className="flex items-center justify-between">
            <Tabs
              tabs={tabs}
              selected={currentView}
              onChange={handleViewChange}
              className="w-fit"
            />
            {currentView === 'chart' && (
              <div className="flex items-center gap-2">
                {showChartTypeControls && !forceChartType && (
                  <>
                    {allowedChartTypes.includes('line') && (
                      <button
                        onClick={() => handleChartTypeChange('line')}
                        className={`p-1.5 sm:p-2 rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700 ${chartType === 'line' ? 'bg-neutral-200 dark:bg-neutral-700' : ''}`}
                      >
                        <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    )}
                    {allowedChartTypes.includes('area') && (
                      <button
                        onClick={() => handleChartTypeChange('area')}
                        className={`p-1.5 sm:p-2 rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700 ${chartType === 'area' ? 'bg-neutral-200 dark:bg-neutral-700' : ''}`}
                      >
                        <Activity className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    )}
                    {allowedChartTypes.includes('bar') && (
                      <button
                        onClick={() => handleChartTypeChange('bar')}
                        className={`p-1.5 sm:p-2 rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700 ${chartType === 'bar' ? 'bg-neutral-200 dark:bg-neutral-700' : ''}`}
                      >
                        <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    )}
                    {allowedChartTypes.includes('pie') && (
                      <button
                        onClick={() => handleChartTypeChange('pie')}
                        className={`p-1.5 sm:p-2 rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-700 ${chartType === 'pie' ? 'bg-neutral-200 dark:bg-neutral-700' : ''}`}
                      >
                        <PieChart className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <div className='pb-2'>
        {loading ? (
          <div className="flex justify-center items-center" style={{ height }}>
            <Spinner />
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col justify-center items-center text-neutral-500 dark:text-neutral-400" style={{ height }}>
            <svg className="w-8 h-8 sm:w-12 sm:h-12 mb-3 sm:mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-base sm:text-lg font-medium">No data available</p>
            <p className="text-xs sm:text-sm">Select filters and click "Go" to fetch data</p>
          </div>
        ) : (
          <div className='h-full'>
            {currentView === 'chart' ? (
              renderChart()
            ) : (
              renderTable()
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CommonDataDisplay; 