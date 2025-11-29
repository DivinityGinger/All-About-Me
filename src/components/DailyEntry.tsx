import { useState } from 'react';
import { Send, Sparkles, Loader } from 'lucide-react';
import { projectId } from '../utils/supabase/info.tsx';
import type { JournalEntry } from '../App';

type Props = {
  accessToken: string;
  onSave: (entry: JournalEntry) => void;
  onCancel: () => void;
};

export function DailyEntry({ accessToken, onSave, onCancel }: Props) {
  const [content, setContent] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setAnalyzing(true);

    try {
      // Call AI analysis endpoint
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2d4d7e66/analyze`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            text: content,
            previousEntries: [] 
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const { analysis } = await response.json();

      // Create entry with analysis
      const entry: JournalEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        content: content.trim(),
        analysis,
      };

      onSave(entry);
    } catch (error) {
      console.error('Failed to analyze entry:', error);
      alert('Failed to analyze your entry. Please check your OpenAI API key configuration and try again.');
      setAnalyzing(false);
    }
  };

  const prompts = [
    "How are you feeling today?",
    "What's been on your mind lately?",
    "Describe any emotions you're experiencing right now.",
    "What relationships are affecting you today?",
    "What are you grateful for today?",
    "What challenges did you face today?",
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-purple-100">
        <div className="mb-6">
          <h2 className="text-purple-900 mb-2">Daily Journal Entry</h2>
          <p className="text-purple-600">
            Share your thoughts and feelings. AI will analyze your entry to detect mood, stress levels, and patterns.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Writing Prompts */}
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="text-purple-500" size={20} />
              <span className="text-sm text-purple-700">Writing Prompts</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {prompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setContent(prompt + ' ')}
                  className="text-left text-sm text-purple-700 hover:text-purple-900 bg-white rounded-lg px-3 py-2 hover:bg-purple-100 transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Text Area */}
          <div>
            <label className="block text-sm text-purple-700 mb-2">
              Your Entry
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start writing about your day, your feelings, your relationships..."
              className="w-full h-64 px-4 py-3 rounded-xl border border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
              disabled={analyzing}
              required
            />
            <div className="mt-2 text-sm text-purple-600">
              {content.length} characters
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={analyzing}
              className="px-6 py-3 rounded-xl border border-purple-300 text-purple-700 hover:bg-purple-50 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!content.trim() || analyzing}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <>
                  <Loader className="animate-spin" size={20} />
                  <span>Analyzing with AI...</span>
                </>
              ) : (
                <>
                  <Send size={20} />
                  <span>Save & Analyze Entry</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-800">
            <strong>🤖 AI Analysis:</strong> Your entry will be analyzed for mood detection, stress levels, 
            emotional themes, and you'll receive personalized insights and suggestions.
          </p>
        </div>
      </div>
    </div>
  );
}
