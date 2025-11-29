import { useState, useEffect } from 'react';
import { Lightbulb, RefreshCw, Sparkles, Heart, Brain } from 'lucide-react';
import { projectId } from '../utils/supabase/info.tsx';
import type { JournalEntry } from '../App';

type Props = {
  entries: JournalEntry[];
  accessToken: string;
};

export function AIPrompts({ entries, accessToken }: Props) {
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const staticPrompts = [
    {
      category: 'Self-Reflection',
      icon: '🪞',
      prompts: [
        'What emotion am I feeling right now, and where do I feel it in my body?',
        'What would I tell a friend who was feeling the way I feel today?',
        'What patterns do I notice in my emotional responses lately?',
        'What am I avoiding thinking about, and why?',
      ]
    },
    {
      category: 'Relationships',
      icon: '💕',
      prompts: [
        'How do my relationships make me feel valued and supported?',
        'What communication patterns do I notice in my closest relationships?',
        'Where do I need to set better boundaries?',
        'Who brings out the best version of me, and why?',
      ]
    },
    {
      category: 'Gratitude',
      icon: '🙏',
      prompts: [
        'What three things am I grateful for today?',
        'Who made a positive impact on my life recently?',
        'What small joys did I experience today?',
        'What strength or quality in myself am I thankful for?',
      ]
    },
    {
      category: 'Growth',
      icon: '🌱',
      prompts: [
        'What challenge helped me grow this week?',
        'What skill or quality do I want to develop?',
        'What would my future self thank me for doing today?',
        'What lesson did I learn from a difficult situation?',
      ]
    },
    {
      category: 'Stress & Anxiety',
      icon: '🧘',
      prompts: [
        'What is within my control right now?',
        'What would help me feel more calm and centered?',
        'What are my stress signals, and how can I respond to them?',
        'What do I need to let go of?',
      ]
    },
    {
      category: 'Self-Care',
      icon: '💆',
      prompts: [
        'What does my mind, body, or spirit need today?',
        'When do I feel most like myself?',
        'What activities recharge my energy?',
        'How can I be kinder to myself today?',
      ]
    },
  ];

  const generatePersonalizedPrompt = async () => {
    if (entries.length === 0) {
      setGeneratedPrompt('Start journaling to receive personalized AI prompts based on your emotional patterns!');
      return;
    }

    setLoading(true);

    try {
      const recentEntries = entries
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5);

      const recentMoods = recentEntries
        .map(e => e.analysis?.mood)
        .filter(Boolean) as string[];

      const recentThemes = recentEntries
        .flatMap(e => e.analysis?.themes || [])
        .filter(Boolean);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2d4d7e66/generate-prompt`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            recentMoods,
            recentThemes,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setGeneratedPrompt(data.prompt);
      } else {
        throw new Error('Failed to generate prompt');
      }
    } catch (error) {
      console.error('Failed to generate personalized prompt:', error);
      setGeneratedPrompt('Unable to generate personalized prompt. Try again or use the prompts below!');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (entries.length > 0) {
      generatePersonalizedPrompt();
    }
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
        <h2 className="text-purple-900 mb-2">AI-Powered Journaling Prompts</h2>
        <p className="text-purple-600">
          Get personalized reflection questions based on your emotional patterns and explore curated prompts.
        </p>
      </div>

      {/* Personalized AI Prompt */}
      <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="text-white" size={32} />
          <h3 className="text-white">Your Personalized Prompt</h3>
        </div>
        
        {loading ? (
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 flex items-center justify-center">
            <RefreshCw className="animate-spin mr-2" size={20} />
            <span>Generating personalized prompt...</span>
          </div>
        ) : (
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 mb-4">
            <p className="text-lg">
              {generatedPrompt || 'Click the button below to generate a personalized prompt based on your recent entries.'}
            </p>
          </div>
        )}

        <button
          onClick={generatePersonalizedPrompt}
          disabled={loading || entries.length === 0}
          className="bg-white text-purple-600 px-6 py-3 rounded-full hover:bg-purple-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <RefreshCw size={20} />
          <span>Generate New Prompt</span>
        </button>

        {entries.length === 0 && (
          <p className="mt-4 text-sm opacity-90">
            Create some journal entries first to receive AI-powered personalized prompts!
          </p>
        )}
      </div>

      {/* Curated Prompts by Category */}
      <div className="grid md:grid-cols-2 gap-6">
        {staticPrompts.map((category) => (
          <div
            key={category.category}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{category.icon}</span>
              <h3 className="text-purple-900">{category.category}</h3>
            </div>
            <ul className="space-y-3">
              {category.prompts.map((prompt, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-all cursor-pointer group"
                >
                  <Lightbulb className="text-purple-500 flex-shrink-0 mt-0.5 group-hover:text-purple-600" size={18} />
                  <p className="text-purple-900 text-sm">{prompt}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Tips Section */}
      <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl p-6 border border-blue-200">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="text-purple-600" size={24} />
          <h3 className="text-purple-900">Journaling Tips</h3>
        </div>
        <ul className="space-y-2 text-purple-800">
          <li className="flex items-start gap-2">
            <span className="text-purple-500">•</span>
            <span>Write without judgment - let your thoughts flow freely</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500">•</span>
            <span>Be honest with yourself - this is your safe space</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500">•</span>
            <span>Focus on how you feel, not just what happened</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500">•</span>
            <span>Try to journal at the same time each day for consistency</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-500">•</span>
            <span>Review your entries periodically to notice patterns</span>
          </li>
        </ul>
      </div>

      {/* Daily Affirmations */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-md border border-purple-100">
        <div className="flex items-center gap-2 mb-4">
          <Heart className="text-pink-500" size={24} />
          <h3 className="text-purple-900">Daily Affirmations</h3>
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {[
            'I am worthy of love and respect',
            'My feelings are valid and important',
            'I am doing the best I can',
            'I choose to focus on what I can control',
            'I am growing and learning every day',
            'I deserve happiness and peace',
          ].map((affirmation, idx) => (
            <div
              key={idx}
              className="bg-pink-50 border border-pink-200 rounded-lg p-4 text-center"
            >
              <p className="text-purple-900">{affirmation}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
