import React, { useState, useEffect, useMemo } from 'react';

interface PieChartData {
  name: string;
  value: number;
  color: string;
}

interface SafePieChartProps {
  data: PieChartData[];
  innerRadius?: number;
  outerRadius?: number;
  formatter?: (value: any, name: any) => [any, any];
  tooltipStyle?: React.CSSProperties;
}

const SafePieChart: React.FC<SafePieChartProps> = ({
  data,
  innerRadius = 35,
  outerRadius = 60,
  formatter,
  tooltipStyle
}) => {
  const [recharts, setRecharts] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);
  const [error, setError] = useState(false);

  const memoizedData = useMemo(() => data, [data]);

  useEffect(() => {
    setIsClient(true);
    
    // Load recharts dynamically
    const loadRecharts = async () => {
      try {
        const module = await import('recharts');
        setRecharts(module);
      } catch (err) {
        console.warn('Failed to load recharts:', err);
        setError(true);
      }
    };

    loadRecharts();
  }, []);

  // Show loading state on server or while loading
  if (!isClient || !recharts) {
    return (
      <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse flex items-center justify-center">
        <span className="text-gray-500 dark:text-gray-400 text-xs">
          {error ? 'Chart Error' : 'Loading...'}
        </span>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
        <span className="text-gray-500 dark:text-gray-400 text-xs">Chart Error</span>
      </div>
    );
  }

  const { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } = recharts;

  try {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={memoizedData}
            cx="50%"
            cy="50%"
            innerRadius={innerRadius}
            outerRadius={outerRadius}
            paddingAngle={2}
            dataKey="value"
          >
            {memoizedData.map((entry: any, index: number) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          {formatter && tooltipStyle && (
            <Tooltip
              formatter={formatter}
              contentStyle={tooltipStyle}
            />
          )}
        </PieChart>
      </ResponsiveContainer>
    );
  } catch (renderError) {
    console.warn('Chart render error:', renderError);
    return (
      <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
        <span className="text-gray-500 dark:text-gray-400 text-xs">Chart Error</span>
      </div>
    );
  }
};

export default SafePieChart;
