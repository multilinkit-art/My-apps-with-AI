
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Link as LinkIcon, 
  Sparkles, 
  ArrowRight, 
  History, 
  PlusCircle, 
  Smartphone,
  Share2,
  Settings,
  AlertCircle
} from 'lucide-react';
import { ShortenedLink, SmartSuggestion } from './types';
import { analyzeUrl } from './services/geminiService';
import HistoryItem from './components/HistoryItem';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isShortening, setIsShortening] = useState(false);
  const [suggestions, setSuggestions] = useState<SmartSuggestion[]>([]);
  const [summary, setSummary] = useState('');
  const [history, setHistory] = useState<ShortenedLink[]>([]);
  const [error, setError] = useState('');
  const [view, setView] = useState<'generate' | 'history'>('generate');

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('shortgy_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('shortgy_history', JSON.stringify(history));
  }, [history]);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    if (error) setError('');
    setSuggestions([]);
    setSummary('');
  };

  const triggerAnalysis = async () => {
    if (!url || !url.startsWith('http')) {
      setError('Please enter a valid URL (starting with http/https)');
      return;
    }
    setIsAnalyzing(true);
    setError('');
    try {
      const result = await analyzeUrl(url);
      setSuggestions(result.suggestions);
      setSummary(result.summary);
      if (result.suggestions.length > 0 && !customAlias) {
        setCustomAlias(result.suggestions[0].alias);
      }
    } catch (err) {
      setError('AI analysis failed. You can still shorten it manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleShorten = async () => {
    if (!url) return;
    setIsShortening(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const finalAlias = customAlias || Math.random().toString(36).substring(2, 7);
    const newLink: ShortenedLink = {
      id: crypto.randomUUID(),
      originalUrl: url,
      shortUrl: `https://short.gy/${finalAlias}`,
      alias: finalAlias,
      summary: summary,
      createdAt: Date.now(),
    };

    setHistory(prev => [newLink, ...prev]);
    setUrl('');
    setCustomAlias('');
    setSuggestions([]);
    setSummary('');
    setIsShortening(false);
    setView('history');
  };

  const deleteLink = useCallback((id: string) => {
    setHistory(prev => prev.filter(link => link.id !== id));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden font-sans">
      {/* Status Bar Mockup */}
      <div className="bg-slate-900 px-6 py-2 flex justify-between items-center text-xs text-slate-400">
        <div className="flex gap-2">
          <span>9:41</span>
        </div>
        <div className="flex items-center gap-2">
          <Smartphone size={12} />
          <Share2 size={12} />
          <Settings size={12} />
        </div>
      </div>

      {/* Header */}
      <header className="p-6 bg-slate-900 border-b border-slate-800 sticky top-0 z-10 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <LinkIcon className="text-slate-950" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">Short.gy</h1>
              <p className="text-xs text-emerald-500 font-medium">Smart Link Tool</p>
            </div>
          </div>
          <button 
            onClick={() => setView(view === 'generate' ? 'history' : 'generate')}
            className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-emerald-400 transition-colors"
          >
            {view === 'generate' ? <History size={24} /> : <PlusCircle size={24} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 android-scroll bg-slate-950">
        {view === 'generate' ? (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Input Section */}
            <div className="space-y-4">
              <div className="relative">
                <input
                  type="url"
                  placeholder="Paste your long URL here..."
                  value={url}
                  onChange={handleUrlChange}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 pr-12 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm"
                />
                <button 
                  onClick={triggerAnalysis}
                  disabled={isAnalyzing || !url}
                  className="absolute right-2 top-2 p-2 bg-slate-800 rounded-xl text-emerald-400 hover:bg-slate-700 disabled:opacity-50 transition-all"
                >
                  <Sparkles size={20} className={isAnalyzing ? "animate-pulse" : ""} />
                </button>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-xs px-2">
                  <AlertCircle size={14} />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* AI Suggestions Section */}
            {(isAnalyzing || suggestions.length > 0) && (
              <div className="bg-slate-900/50 rounded-2xl p-4 border border-emerald-500/20 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-emerald-400" />
                  <h2 className="text-sm font-semibold text-emerald-400">AI Magic Insights</h2>
                </div>

                {isAnalyzing ? (
                  <div className="space-y-2 py-4">
                    <div className="h-4 w-3/4 bg-slate-800 animate-pulse rounded"></div>
                    <div className="h-4 w-1/2 bg-slate-800 animate-pulse rounded"></div>
                  </div>
                ) : (
                  <>
                    {summary && (
                      <p className="text-xs text-slate-400 italic bg-slate-950 p-2 rounded-lg border border-slate-800">
                        "{summary}"
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((s, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCustomAlias(s.alias)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                            customAlias === s.alias 
                              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' 
                              : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-emerald-500/50'
                          }`}
                        >
                          /{s.alias}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Custom Alias Section */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Custom Alias (Optional)</label>
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <span className="text-slate-500 font-medium">short.gy/</span>
                <input
                  type="text"
                  placeholder="my-link"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  className="flex-1 bg-transparent border-none focus:outline-none text-emerald-400 font-bold placeholder:text-slate-700"
                />
              </div>
            </div>

            {/* Shorten Button */}
            <button
              onClick={handleShorten}
              disabled={!url || isShortening}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-4 rounded-2xl shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
            >
              {isShortening ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>Shortening...</span>
                </>
              ) : (
                <>
                  <span>Create Short Link</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">Your Links</h2>
              <span className="text-xs bg-slate-800 px-3 py-1 rounded-full text-slate-400">
                {history.length} links
              </span>
            </div>
            
            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-600 text-center px-10">
                <div className="p-6 bg-slate-900 rounded-full mb-4">
                  <History size={48} />
                </div>
                <p className="text-lg font-medium">No history yet</p>
                <p className="text-sm">Start shortening URLs to see them here.</p>
              </div>
            ) : (
              <div className="pb-10">
                {history.map(link => (
                  <HistoryItem key={link.id} link={link} onDelete={deleteLink} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Floating Action Button for Generate View (Sticky Bottom) */}
      {view === 'history' && (
        <button
          onClick={() => setView('generate')}
          className="absolute bottom-8 right-8 w-14 h-14 bg-emerald-500 rounded-full shadow-2xl shadow-emerald-500/40 flex items-center justify-center text-slate-950 transform hover:scale-110 active:scale-90 transition-all"
        >
          <PlusCircle size={32} />
        </button>
      )}

      {/* Tab Bar Mockup */}
      <footer className="bg-slate-900/80 backdrop-blur-md border-t border-slate-800 py-3 px-10 flex justify-between items-center">
        <button 
          onClick={() => setView('generate')}
          className={`flex flex-col items-center gap-1 transition-colors ${view === 'generate' ? 'text-emerald-500' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <PlusCircle size={24} />
          <span className="text-[10px] font-bold">GENERATE</span>
        </button>
        <button 
          onClick={() => setView('history')}
          className={`flex flex-col items-center gap-1 transition-colors ${view === 'history' ? 'text-emerald-500' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <History size={24} />
          <span className="text-[10px] font-bold">HISTORY</span>
        </button>
      </footer>
    </div>
  );
};

export default App;
