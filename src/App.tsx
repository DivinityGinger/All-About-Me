import { useState, useEffect } from 'react';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { DailyEntry } from './components/DailyEntry';
import { Analytics } from './components/Analytics';
import { JournalHistory } from './components/JournalHistory';
import { AIPrompts } from './components/AIPrompts';
import { Home, PenLine, BarChart3, BookOpen, Lightbulb, LogOut } from 'lucide-react';
import { projectId, publicAnonKey } from './utils/supabase/info.tsx';

export type JournalEntry = {
  id: string;
  timestamp: string;
  content: string;
  analysis?: {
    mood: string;
    stressLevel: number;
    themes: string[];
    intensity: number;
    response: string;
    suggestion: string;
  };
};

export type User = {
  id: string;
  email: string;
  name: string;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'dashboard' | 'entry' | 'analytics' | 'journal' | 'prompts'>('dashboard');
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // Check for existing session
  useEffect(() => {
    const checkSession = async () => {
      const savedToken = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');
      
      if (savedToken && savedUser) {
        setAccessToken(savedToken);
        setUser(JSON.parse(savedUser));
        await loadEntries(savedToken);
      }
      setLoading(false);
    };
    
    checkSession();
  }, []);

  const loadEntries = async (token: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2d4d7e66/entries`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries || []);
      }
    } catch (error) {
      console.error('Failed to load entries:', error);
    }
  };

  const handleLogin = async (token: string, userData: User) => {
    setAccessToken(token);
    setUser(userData);
    localStorage.setItem('accessToken', token);
    localStorage.setItem('user', JSON.stringify(userData));
    await loadEntries(token);
  };

  const handleLogout = () => {
    setAccessToken(null);
    setUser(null);
    setEntries([]);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  };

  const handleSaveEntry = async (entry: JournalEntry) => {
    if (!accessToken) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2d4d7e66/entries`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(entry),
        }
      );

      if (response.ok) {
        await loadEntries(accessToken);
        setActiveView('dashboard');
      } else {
        const error = await response.json();
        console.error('Failed to save entry:', error);
        alert('Failed to save entry. Please try again.');
      }
    } catch (error) {
      console.error('Save entry exception:', error);
      alert('Failed to save entry. Please try again.');
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!accessToken || !confirm('Are you sure you want to delete this entry?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-2d4d7e66/entries/${entryId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        await loadEntries(accessToken);
      }
    } catch (error) {
      console.error('Delete entry exception:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center">
        <div className="text-purple-600">Loading...</div>
      </div>
    );
  }

  if (!user || !accessToken) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-purple-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-purple-900">Emotional Intelligence Journal</h1>
              <p className="text-sm text-purple-600">Welcome back, {user.name}!</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-purple-600 hover:text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-50 transition-all"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white/60 backdrop-blur-sm border-b border-purple-100 sticky top-[73px] z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`flex items-center gap-2 px-6 py-3 whitespace-nowrap transition-all ${
                activeView === 'dashboard'
                  ? 'text-purple-700 border-b-2 border-purple-500'
                  : 'text-purple-600 hover:text-purple-700'
              }`}
            >
              <Home size={20} />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setActiveView('entry')}
              className={`flex items-center gap-2 px-6 py-3 whitespace-nowrap transition-all ${
                activeView === 'entry'
                  ? 'text-purple-700 border-b-2 border-purple-500'
                  : 'text-purple-600 hover:text-purple-700'
              }`}
            >
              <PenLine size={20} />
              <span>New Entry</span>
            </button>
            <button
              onClick={() => setActiveView('analytics')}
              className={`flex items-center gap-2 px-6 py-3 whitespace-nowrap transition-all ${
                activeView === 'analytics'
                  ? 'text-purple-700 border-b-2 border-purple-500'
                  : 'text-purple-600 hover:text-purple-700'
              }`}
            >
              <BarChart3 size={20} />
              <span>Analytics</span>
            </button>
            <button
              onClick={() => setActiveView('journal')}
              className={`flex items-center gap-2 px-6 py-3 whitespace-nowrap transition-all ${
                activeView === 'journal'
                  ? 'text-purple-700 border-b-2 border-purple-500'
                  : 'text-purple-600 hover:text-purple-700'
              }`}
            >
              <BookOpen size={20} />
              <span>Journal History</span>
            </button>
            <button
              onClick={() => setActiveView('prompts')}
              className={`flex items-center gap-2 px-6 py-3 whitespace-nowrap transition-all ${
                activeView === 'prompts'
                  ? 'text-purple-700 border-b-2 border-purple-500'
                  : 'text-purple-600 hover:text-purple-700'
              }`}
            >
              <Lightbulb size={20} />
              <span>AI Prompts</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeView === 'dashboard' && (
          <Dashboard 
            entries={entries} 
            accessToken={accessToken}
            onNewEntry={() => setActiveView('entry')}
          />
        )}
        {activeView === 'entry' && (
          <DailyEntry 
            accessToken={accessToken}
            onSave={handleSaveEntry}
            onCancel={() => setActiveView('dashboard')}
          />
        )}
        {activeView === 'analytics' && (
          <Analytics 
            entries={entries}
            accessToken={accessToken}
          />
        )}
        {activeView === 'journal' && (
          <JournalHistory 
            entries={entries}
            onDelete={handleDeleteEntry}
          />
        )}
        {activeView === 'prompts' && (
          <AIPrompts 
            entries={entries}
            accessToken={accessToken}
          />
        )}
      </main>
    </div>
  );
}
