import { useState, useEffect } from 'react';
import { Heart, TrendingUp, Calendar, Brain, PenLine, BarChart3 } from 'lucide-react';
import type { JournalEntry } from '../App';

type Props = {
  entries: JournalEntry[];
  accessToken: string;
  onNewEntry: () => void;
};

export function Dashboard({ entries, accessToken, onNewEntry }: Props) {
  const [patterns, setPatterns] = useState<any>(null);

  const getRecentEntries = () => {
    return entries
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  };

  const getStreakDays = () => {
    if (entries.length === 0) return 0;
    
    const sortedEntries = [...entries].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const entry of sortedEntries) {
      const entryDate = new Date(entry.timestamp);
      entryDate.setHours(0, 0, 0, 0);
      
      const diffDays = Math.floor((currentDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (diffDays > streak) {
        break;
      }
    }
    
    return streak;
  };

  const getThisWeekCount = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return entries.filter(e => new Date(e.timestamp) >= weekAgo).length;
  };

  const getAverageStress = () => {
    const withStress = entries.filter(e => e.analysis?.stressLevel);
    if (withStress.length === 0) return 0;
    const total = withStress.reduce((sum, e) => sum + (e.analysis?.stressLevel || 0), 0);
    return (total / withStress.length).toFixed(1);
  };

  const getMoodEmoji = (mood?: string) => {
    const moodMap: Record<string, string> = {
      'joyful': '😄',
      'content': '😊',
      'neutral': '😐',
      'anxious': '😰',
      'sad': '😔',
      'angry': '😡',
      'stressed': '😫',
      'calm': '😌',
      'excited': '🤩',
      'tired': '😴',
    };
    return mood ? moodMap[mood.toLowerCase()] || '✨' : '✨';
  };

  const recentEntries = getRecentEntries();
  const streak = getStreakDays();
  const thisWeek = getThisWeekCount();
  const avgStress = getAverageStress();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Welcome Hero */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-3xl p-8 text-white shadow-xl">
        <h2 className="mb-3">Welcome to Your Emotional Wellness Dashboard</h2>
        <p className="mb-6 opacity-90 max-w-2xl">
          Track your emotional patterns, understand your mental health trends, and receive 
          AI-powered insights to support your emotional wellbeing.
        </p>
        <button
          onClick={onNewEntry}
          className="bg-white text-purple-600 px-8 py-3 rounded-full hover:bg-purple-50 transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2"
        >
          <PenLine size={20} />
          <span>Create New Entry</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-start justify-between mb-2">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Heart className="text-purple-500" size={24} />
            </div>
          </div>
          <p className="text-sm text-purple-600 mb-1">Total Entries</p>
          <p className="text-3xl text-purple-900">{entries.length}</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-start justify-between mb-2">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="text-green-500" size={24} />
            </div>
          </div>
          <p className="text-sm text-purple-600 mb-1">Current Streak</p>
          <p className="text-3xl text-purple-900">{streak} <span className="text-lg">days</span></p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-start justify-between mb-2">
            <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
              <Calendar className="text-pink-500" size={24} />
            </div>
          </div>
          <p className="text-sm text-purple-600 mb-1">This Week</p>
          <p className="text-3xl text-purple-900">{thisWeek}</p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <div className="flex items-start justify-between mb-2">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Brain className="text-orange-500" size={24} />
            </div>
          </div>
          <p className="text-sm text-purple-600 mb-1">Avg. Stress Level</p>
          <p className="text-3xl text-purple-900">{avgStress} <span className="text-lg">/10</span></p>
        </div>
      </div>

      {/* Recent Entries with AI Insights */}
      {recentEntries.length > 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
          <h3 className="text-purple-900 mb-4">Recent Entries & AI Insights</h3>
          <div className="space-y-4">
            {recentEntries.map((entry) => (
              <div
                key={entry.id}
                className="bg-purple-50 rounded-xl p-4 hover:bg-purple-100 transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className="text-3xl">{getMoodEmoji(entry.analysis?.mood)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="text-sm text-purple-600">
                        {new Date(entry.timestamp).toLocaleDateString([], { 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                      {entry.analysis?.mood && (
                        <span className="bg-purple-200 text-purple-800 px-3 py-1 rounded-full text-xs">
                          {entry.analysis.mood}
                        </span>
                      )}
                      {entry.analysis?.stressLevel && (
                        <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs">
                          Stress: {entry.analysis.stressLevel}/10
                        </span>
                      )}
                    </div>
                    <p className="text-purple-900 line-clamp-2 mb-2">
                      {entry.content}
                    </p>
                    {entry.analysis?.response && (
                      <div className="bg-white rounded-lg p-3 mt-2 border border-purple-200">
                        <p className="text-sm text-purple-700">
                          <strong>AI Insight:</strong> {entry.analysis.response}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 border border-purple-200">
          <div className="flex items-center gap-3 mb-3">
            <BarChart3 className="text-purple-600" size={24} />
            <h3 className="text-purple-900">View Analytics</h3>
          </div>
          <p className="text-purple-700 mb-4">
            Explore your mood trends, stress patterns, and emotional insights over time.
          </p>
          <button className="bg-white text-purple-600 px-6 py-2 rounded-lg hover:bg-purple-50 transition-all">
            View Analytics →
          </button>
        </div>

        <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl p-6 border border-blue-200">
          <div className="flex items-center gap-3 mb-3">
            <Brain className="text-blue-600" size={24} />
            <h3 className="text-purple-900">AI Prompts</h3>
          </div>
          <p className="text-purple-700 mb-4">
            Get personalized journaling prompts and reflection questions based on your patterns.
          </p>
          <button className="bg-white text-purple-600 px-6 py-2 rounded-lg hover:bg-purple-50 transition-all">
            Get Prompts →
          </button>
        </div>
      </div>

      {/* Empty State */}
      {entries.length === 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center shadow-md border border-purple-100">
          <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <PenLine className="text-purple-500" size={32} />
          </div>
          <h3 className="text-purple-900 mb-2">Start Your Emotional Wellness Journey</h3>
          <p className="text-purple-600 mb-6 max-w-md mx-auto">
            Create your first journal entry to begin tracking your emotions and receiving personalized AI insights.
          </p>
          <button
            onClick={onNewEntry}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-full hover:from-purple-600 hover:to-pink-600 transition-all shadow-md hover:shadow-lg"
          >
            Create Your First Entry
          </button>
        </div>
      )}
    </div>
  );
}
