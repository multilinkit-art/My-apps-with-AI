
import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Trash2, Clock } from 'lucide-react';
import { ShortenedLink } from '../types';

interface HistoryItemProps {
  link: ShortenedLink;
  onDelete: (id: string) => void;
}

const HistoryItem: React.FC<HistoryItemProps> = ({ link, onDelete }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(link.shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4 mb-4 transition-all hover:bg-slate-800">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1 min-w-0 pr-4">
          <h3 className="text-emerald-400 font-bold truncate text-lg">
            short.gy/{link.alias}
          </h3>
          <p className="text-slate-400 text-sm truncate mb-1">
            {link.originalUrl}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="p-2 bg-slate-700 rounded-full hover:bg-slate-600 transition-colors"
          >
            {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
          </button>
          <button
            onClick={() => onDelete(link.id)}
            className="p-2 bg-slate-700 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      
      {link.summary && (
        <div className="bg-slate-900/50 rounded-lg p-3 mb-3 border-l-2 border-emerald-500">
          <p className="text-slate-300 text-sm italic">"{link.summary}"</p>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1">
          <Clock size={12} />
          <span>{formatDate(link.createdAt)}</span>
        </div>
        <a 
          href={link.originalUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-emerald-500 hover:underline"
        >
          <span>Visit Original</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
};

export default HistoryItem;
