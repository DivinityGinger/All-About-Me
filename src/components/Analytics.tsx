import { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Brain, Activity, Cloud } from 'lucide-react';
import { projectId } from '../utils/supabase/info.tsx';
import type { JournalEntry } from '../App';

type Props = {
  entries: JournalEntry[];
  accessToken: string;
};

export function Analytics({ entries, accessToken }: Props) {
  const [patterns, setPatterns] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatterns();
  }, [entries]);

  const loadPatterns = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2d4d7e66/patterns`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPatterns(data.patterns);
      }
    } catch (error) {
      console.error('Failed to load patterns:', error);
    } finally {
      setLoading(false);
    }
  };

  // Prepare mood trend data
  const getMoodTrendData = () => {
    const sorted = [...entries]
      .filter(e => e.analysis?.mood)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-14); // Last 14 entries

    return sorted.map((entry, idx) => ({
      date: new Date(entry.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      stress: entry.analysis?.stressLevel || 0,
      intensity: entry.analysis?.intensity || 0,
    }));
  };

  // Prepare mood distribution data
  const getMoodDistributionData = () => {
    if (!patterns?.moodDistribution) return [];
    
    return Object.entries(patterns.moodDistribution).map(([mood, count]) => ({
      name: mood,
      value: count as number,
    }));
  };

  // Prepare themes data
  const getThemesData = () => {
    if (!patterns?.topThemes) return [];
    return patterns.topThemes.slice(0, 8);
  };

  const COLORS = [
    '#8b5cf6', '#ec4899', '#3b82f6', '#10b981', 
    '#f59e0b', '#ef4444', '#06b6d4', '#6366f1'
  ];

  const moodTrendData = getMoodTrendData();
  const moodDistribution = getMoodDistributionData();
  const themesData = getThemesData();

  if (entries.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center shadow-md border border-purple-100">
          <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChart className="text-purple-500" size={32} />
          </div>
          <h3 className="text-purple-900 mb-2">No Analytics Yet</h3>
          <p className="text-purple-600">
            Create some journal entries to see your emotional patterns and trends.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
        <h2 className="text-purple-900 mb-2">Emotional Analytics</h2>
        <p className="text-purple-600">
          AI-powered insights into your emotional patterns, stress trends, and wellness journey.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Activity className="text-purple-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-purple-600">Avg. Stress Level</p>
              <p className="text-2xl text-purple-900">
                {patterns?.averageStress?.toFixed(1) || '0'}/10
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
              <Brain className="text-pink-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-purple-600">Avg. Intensity</p>
              <p className="text-2xl text-purple-900">
                {patterns?.averageIntensity?.toFixed(1) || '0'}/10
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="text-blue-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-purple-600">Total Entries</p>
              <p className="text-2xl text-purple-900">{entries.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mood & Stress Trends */}
      {moodTrendData.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <h3 className="text-purple-900 mb-4">Stress & Intensity Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={moodTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" />
              <XAxis dataKey="date" stroke="#9333ea" />
              <YAxis stroke="#9333ea" domain={[0, 10]} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: '1px solid #e9d5ff',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="stress" 
                stroke="#f59e0b" 
                strokeWidth={2}
                name="Stress Level"
                dot={{ fill: '#f59e0b', r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="intensity" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                name="Emotional Intensity"
                dot={{ fill: '#8b5cf6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Mood Distribution & Themes */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Mood Distribution */}
        {moodDistribution.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
            <h3 className="text-purple-900 mb-4">Mood Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={moodDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {moodDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Top Themes */}
        {themesData.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
            <h3 className="text-purple-900 mb-4">Most Common Themes</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={themesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e9d5ff" />
                <XAxis dataKey="theme" stroke="#9333ea" />
                <YAxis stroke="#9333ea" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid #e9d5ff',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Word Cloud Alternative - Tag Cloud */}
      {themesData.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-center gap-2 mb-4">
            <Cloud className="text-purple-500" size={24} />
            <h3 className="text-purple-900">Emotional Themes Cloud</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {themesData.map((theme, idx) => {
              const size = Math.min(2.5, 1 + (theme.count / themesData[0].count));
              return (
                <span
                  key={idx}
                  className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full hover:bg-purple-200 transition-all cursor-default"
                  style={{ fontSize: `${size}rem` }}
                >
                  {theme.theme}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Insights Summary */}
      <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 border border-purple-200">
        <h3 className="text-purple-900 mb-3">AI Summary</h3>
        <div className="space-y-2 text-purple-800">
          <p>
            📊 You've created <strong>{entries.length}</strong> journal entries
          </p>
          {patterns?.averageStress && (
            <p>
              😰 Your average stress level is <strong>{patterns.averageStress.toFixed(1)}/10</strong>
              {patterns.averageStress > 7 && ' - Consider stress management techniques'}
              {patterns.averageStress < 4 && ' - Great job managing stress!'}
            </p>
          )}
          {moodDistribution.length > 0 && (
            <p>
              😊 Your most common mood is <strong>{moodDistribution[0].name}</strong>
            </p>
          )}
          {themesData.length > 0 && (
            <p>
              💭 Your top emotional theme is <strong>{themesData[0].theme}</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
