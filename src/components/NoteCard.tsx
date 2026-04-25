import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Note } from '../types';
import { MoreHorizontal, MessageSquare, Share2, ChevronUp, ChevronDown, User, AlertTriangle, Clock, Gavel, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface NoteCardProps {
  note: Note;
  onDelete: (id: string) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, onDelete }) => {
  const timeAgo = formatDistanceToNow(note.createdAt, { addSuffix: true });

  const categoryStyles = {
    action: { color: 'text-blue-500', bar: 'bg-blue-400', label: 'Action Item' },
    decision: { color: 'text-green-500', bar: 'bg-green-400', label: 'Decision' },
    problem: { color: 'text-red-500', bar: 'bg-red-400', label: 'Problem' },
    discussion: { color: 'text-purple-500', bar: 'bg-purple-400', label: 'Discussion' },
  };

  const style = categoryStyles[note.category];

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-start gap-4 hover:shadow-md transition-all group cursor-pointer relative">
      <div className={`w-1 h-10 ${style.bar} rounded-full shrink-0 mt-1`}></div>
      <div className="flex-1">
        <div className="flex justify-between items-center mb-1 pr-6">
          <p className={`text-[10px] font-bold ${style.color} uppercase tracking-wider`}>{style.label}</p>
          <span className="text-[10px] text-gray-400">{timeAgo}</span>
        </div>
        <h4 className="text-sm font-semibold text-app-text-main mb-1 pr-6 line-clamp-1">{note.title || 'Untitled note'}</h4>
        <div className="text-xs text-gray-500 markdown-body line-clamp-2">
          <ReactMarkdown>{note.content}</ReactMarkdown>
        </div>
        
        {/* Additional metadata based on category */}
        {note.category === 'action' && note.assignee && (
          <div className="mt-3 flex items-center justify-between border-t border-gray-50 pt-2">
            <span className="text-[10px] font-medium text-gray-400 flex items-center gap-1">
              <User size={10} /> {note.assignee}
            </span>
            <span className="text-[10px] font-medium text-gray-400">Due {note.dueDate}</span>
          </div>
        )}
      </div>
      
      <button 
        onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
        className="absolute top-4 right-4 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all z-10"
        title="Delete note"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
};
