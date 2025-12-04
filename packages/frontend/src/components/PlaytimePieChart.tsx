import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import api from '../utils/api';

interface PlaytimeData {
  platform: string;
  minutes: number;
}

interface PlaytimePieChartProps {
  userId?: string;
  className?: string;
}

const COLORS = [
  '#8b5cf6', // Purple
  '#3b82f6', // Blue
  '#10b981', // Green
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#ec4899', // Pink
  '#14b8a6', // Teal
];

export default function PlaytimePieChart({ className = '' }: PlaytimePieChartProps) {
  const [data, setData] = useState<PlaytimeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPlaytimeData();
  }, []);

  const loadPlaytimeData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<{
        success: boolean;
        data: {
          byPlatform: Array<{ platform: string; minutes: number }>;
        };
      }>('/api/analytics/playtime');

      // Transform the data for the pie chart
      const playtimeData = response.data.data.byPlatform.map((item) => ({
        platform: item.platform,
        minutes: item.minutes,
      }));

      console.log('Playtime data received:', playtimeData);
      setData(playtimeData);
    } catch (err) {
      console.error('Failed to load playtime data:', err);
      setError('Failed to load playtime data');
    } finally {
      setLoading(false);
    }
  };

  const formatPlaytime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    if (hours < 1) return `${minutes}m`;
    if (hours < 100) return `${hours}h`;
    return `${(hours / 1000).toFixed(1)}k hrs`;
  };

  interface TooltipProps {
    active?: boolean;
    payload?: Array<{
      name: string;
      value: number;
      payload: { total: number };
    }>;
  }

  const CustomTooltip = ({ active, payload }: TooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="glass-card p-3 border border-white/20">
          <p className="text-white font-semibold capitalize">{data.name}</p>
          <p className="text-white/70">{formatPlaytime(data.value)}</p>
          <p className="text-white/50 text-sm">
            {((data.value / data.payload.total) * 100).toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className={`glass-card p-6 ${className}`}>
        <h3 className="text-xl font-bold text-white mb-4">Playtime by Platform</h3>
        <div className="h-80 flex items-center justify-center">
          <div className="animate-pulse text-white/50">Loading chart...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`glass-card p-6 ${className}`}>
        <h3 className="text-xl font-bold text-white mb-4">Playtime by Platform</h3>
        <div className="h-80 flex items-center justify-center">
          <div className="text-red-400">{error}</div>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={`glass-card p-6 ${className}`}>
        <h3 className="text-xl font-bold text-white mb-4">Playtime by Platform</h3>
        <div className="h-80 flex items-center justify-center">
          <div className="text-white/50">No playtime data available</div>
        </div>
      </div>
    );
  }

  // Calculate total for percentage display
  const total = data.reduce((sum, item) => sum + item.minutes, 0);
  const dataWithTotal = data.map((item) => ({ ...item, total }));

  // Special handling for single platform
  if (data.length === 1) {
    return (
      <div className={`glass-card p-6 ${className}`}>
        <h3 className="text-xl font-bold text-white mb-4">Playtime by Platform</h3>
        <div className="h-80 flex flex-col items-center justify-center">
          <div className="text-center">
            <div
              className="w-48 h-48 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ backgroundColor: COLORS[0] }}
            >
              <div className="text-white text-center">
                <p className="text-2xl font-bold capitalize">{data[0].platform}</p>
                <p className="text-lg">{formatPlaytime(data[0].minutes)}</p>
                <p className="text-sm opacity-75">100%</p>
              </div>
            </div>
            <p className="text-white/70 text-sm">You currently have one platform connected</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`glass-card p-6 ${className}`}>
      <h3 className="text-xl font-bold text-white mb-4">Playtime by Platform</h3>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={dataWithTotal}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="minutes"
            nameKey="platform"
          >
            {dataWithTotal.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span className="text-white capitalize">{value}</span>}
            wrapperStyle={{ paddingTop: '20px' }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
