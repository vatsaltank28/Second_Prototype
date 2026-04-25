import React from 'react';
import { Search, Share2, MoreVertical, Menu } from 'lucide-react';
import type { ActiveView } from '../App';

interface TopBarProps {
  onSearch: (query: string) => void;
  searchQuery: string;
  activeView: ActiveView;
  viewLabel: string;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

export const TopBar: React.FC<TopBarProps> = ({ 
  onSearch, 
  searchQuery,
  activeView,
  viewLabel,
  onToggleSidebar,
  sidebarOpen
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-app-border flex justify-between items-center px-4 md:px-8 z-50">
      <div className="flex items-center gap-2 md:gap-4">
        <button onClick={onToggleSidebar} className="p-2 text-gray-500 hover:bg-gray-100 rounded-md transition-colors">
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2 md:gap-4 text-sm text-gray-400">
          <span className="hidden sm:inline">Work</span>
          <svg className="w-3 h-3 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span className="text-app-text-main font-medium">{viewLabel}</span>
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input 
            type="text" 
            placeholder="Search (Ctrl+K)" 
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            className="pl-10 pr-4 py-1.5 bg-gray-50 border border-transparent rounded-md text-sm focus:bg-white focus:ring-1 focus:ring-blue-600 focus:border-blue-600 outline-none w-48 md:w-64 transition-all"
          />
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-400 italic hidden lg:block">Last synced 2m ago</span>
          <button className="px-4 py-1.5 bg-gray-900 text-white rounded text-sm hover:bg-gray-800 transition-colors">Share</button>
        </div>
      </div>
    </header>
  );
};
