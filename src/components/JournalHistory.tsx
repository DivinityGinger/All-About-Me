import { useState } from 'react';
import { Calendar, Trash2, Download, Search, ChevronDown, ChevronUp } from 'lucide-react';
import type { JournalEntry } from '../App';

type Props = {
  entries: JournalEntry[];
  onDelete: (entryId: string) => void;
};

export function JournalHistory({ entries, onDelete }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'mood'>('date');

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

  const getMoodColor = (mood?: string) => {
    const colorMap: Record<string, string> = {
      'joyful': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'content': 'bg-green-100 text-green-800 border-green-200',
      'neutral': 'bg-gray-100 text-gray-800 border-gray-200',
      'anxious': 'bg-orange-100 text-orange-800 border-orange-200',
      'sad': 'bg-blue-100 text-blue-800 border-blue-200',
      'angry': 'bg-red-100 text-red-800 border-red-200',
      'stressed': 'bg-purple-100 text-purple-800 border-purple-200',
      'calm': 'bg-teal-100 text-teal-800 border-teal-200',
      'excited': 'bg-pink-100 text-pink-800 border-pink-200',
      'tired': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    };
    return mood ? colorMap[mood.toLowerCase()] || 'bg-purple-100 text-purple-800 border-purple-200' : 'bg-purple-100 text-purple-800 border-purple-200';
  };

  const filteredAndSortedEntries = entries
    .filter(entry => 
      entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.analysis?.themes?.some(theme => theme.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      }
      return (a.analysis?.mood || '').localeCompare(b.analysis?.mood || '');
    });

  const exportToCSV = () => {
    const headers = ['Date', 'Time', 'Mood', 'Stress Level', 'Intensity', 'Content', 'Themes', 'AI Response', 'Suggestion'];
    const rows = entries.map(entry => {
      const date = new Date(entry.timestamp);
      return [
        date.toLocaleDateString(),
        date.toLocaleTimeString(),
        entry.analysis?.mood || '',
        entry.analysis?.stressLevel || '',
        entry.analysis?.intensity || '',
        `"${entry.content.replace(/"/g, '""')}"`,
        entry.analysis?.themes?.join('; ') || '',
        `"${(entry.analysis?.response || '').replace(/"/g, '""')}"`,
        `"${(entry.analysis?.suggestion || '').replace(/"/g, '""')}"`,
      ];
    });

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emotional-journal-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    const content = entries.map(entry => {
      const date = new Date(entry.timestamp).toLocaleString();
      return `
Date: ${date}
Mood: ${entry.analysis?.mood || 'N/A'}
Stress Level: ${entry.analysis?.stressLevel || 'N/A'}/10
Emotional Intensity: ${entry.analysis?.intensity || 'N/A'}/10

Entry:
${entry.content}

${entry.analysis?.themes ? `Themes: ${entry.analysis.themes.join(', ')}` : ''}

${entry.analysis?.response ? `AI Response: ${entry.analysis.response}` : ''}

${entry.analysis?.suggestion ? `Suggestion: ${entry.analysis.suggestion}` : ''}

-------------------
      `.trim();
    }).join('\n\n');

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emotional-journal-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (entries.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center shadow-md border border-purple-100">
          <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="text-purple-500" size={32} />
          </div>
          <h3 className="text-purple-900 mb-2">No Journal Entries Yet</h3>
          <p className="text-purple-600">
            Create your first entry to start tracking your emotional journey.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header & Controls */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-purple-900 mb-1">Journal History</h2>
            <p className="text-sm text-purple-600">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'} • 
              {filteredAndSortedEntries.length} shown
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportToCSV}
              className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all"
            >
              <Download size={18} />
              <span>Export CSV</span>
            </button>
            <button
              onClick={exportToPDF}
              className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-all"
            >
              <Download size={18} />
              <span>Export TXT</span>
            </button>
          </div>
        </div>

        {/* Search & Sort */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-400" size={20} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search entries or themes..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'date' | 'mood')}
            className="px-4 py-2 rounded-lg border border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
          >
            <option value="date">Sort by Date</option>
            <option value="mood">Sort by Mood</option>
          </select>
        </div>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredAndSortedEntries.map((entry) => (
          <div
            key={entry.id}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-md border border-purple-100 overflow-hidden"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="text-4xl">{getMoodEmoji(entry.analysis?.mood)}</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar size={16} className="text-purple-500" />
                      <span className="text-sm text-purple-600">
                        {new Date(entry.timestamp).toLocaleString([], {
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {entry.analysis?.mood && (
                        <span className={`px-3 py-1 rounded-full text-xs border ${getMoodColor(entry.analysis.mood)}`}>
                          {entry.analysis.mood}
                        </span>
                      )}
                      {entry.analysis?.stressLevel !== undefined && (
                        <span className="bg-orange-100 text-orange-800 border border-orange-200 px-3 py-1 rounded-full text-xs">
                          Stress: {entry.analysis.stressLevel}/10
                        </span>
                      )}
                      {entry.analysis?.intensity !== undefined && (
                        <span className="bg-purple-100 text-purple-800 border border-purple-200 px-3 py-1 rounded-full text-xs">
                          Intensity: {entry.analysis.intensity}/10
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onDelete(entry.id)}
                  className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              {/* Content Preview */}
              <div className="mb-4">
                <p className={`text-purple-900 ${expandedEntry === entry.id ? '' : 'line-clamp-3'}`}>
                  {entry.content}
                </p>
                {entry.content.length > 200 && (
                  <button
                    onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                    className="text-purple-600 hover:text-purple-700 text-sm mt-2 flex items-center gap-1"
                  >
                    {expandedEntry === entry.id ? (
                      <>Show less <ChevronUp size={16} /></>
                    ) : (
                      <>Show more <ChevronDown size={16} /></>
                    )}
                  </button>
                )}
              </div>

              {/* Themes */}
              {entry.analysis?.themes && entry.analysis.themes.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm text-purple-600 mb-2">Themes:</p>
                  <div className="flex flex-wrap gap-2">
                    {entry.analysis.themes.map((theme, idx) => (
                      <span
                        key={idx}
                        className="bg-purple-50 text-purple-700 px-3 py-1 rounded-lg text-sm"
                      >
                        {theme}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Insights (expandable) */}
              {expandedEntry === entry.id && (
                <div className="space-y-3 mt-4 pt-4 border-t border-purple-100">
                  {entry.analysis?.response && (
                    <div className="bg-purple-50 rounded-lg p-4">
                      <p className="text-sm text-purple-600 mb-1">AI Response:</p>
                      <p className="text-purple-900">{entry.analysis.response}</p>
                    </div>
                  )}
                  {entry.analysis?.suggestion && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-blue-600 mb-1">Suggestion:</p>
                      <p className="text-blue-900">{entry.analysis.suggestion}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredAndSortedEntries.length === 0 && (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center shadow-md border border-purple-100">
          <p className="text-purple-600">No entries match your search.</p>
        </div>
      )}
    </div>
  );
}
