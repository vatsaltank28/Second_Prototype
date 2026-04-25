/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { NoteCard } from './components/NoteCard';
import { NoteInput } from './components/NoteInput';
import { GroupChat } from './components/GroupChat';
import { Note, NoteCategory } from './types';
import { Calendar, Users, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export type ActiveView = 'all' | NoteCategory;

const INITIAL_NOTES: Note[] = [
  {
    id: '1',
    category: 'action',
    title: 'Finalize UI kit for mobile',
    content: 'Complete the migration of all legacy components to the new 4px grid system.',
    priority: 'high',
    assignee: 'Jayesh Yadav ',
    assigneeAvatar: 'https://i.pravatar.cc/150?u=sarah',
    dueDate: 'March 28',
    createdAt: Date.now() - 3600000 * 24
  },
  {
    id: '2',
    category: 'action',
    title: 'Refine API documentation',
    content: 'Update the developer portal with the new authentication endpoints.',
    priority: 'medium',
    assignee: 'Kalpesh Roundhal',
    assigneeAvatar: 'https://i.pravatar.cc/150?u=marcus',
    dueDate: 'March 31',
    createdAt: Date.now() - 3600000 * 24
  },
  {
    id: '3',
    category: 'decision',
    title: 'Cloud Vendor: AWS',
    content: 'Unanimous agreement to proceed with AWS for infrastructure scaling.',
    createdAt: Date.now() - 3600000 * 48
  },
  {
    id: '4',
    category: 'decision',
    title: 'Release Schedule',
    content: 'Bi-weekly sprints with feature flags for all new experimental modules.',
    createdAt: Date.now() - 3600000 * 48
  },
  {
    id: '5',
    category: 'problem',
    type: 'Tech Blocker',
    title: 'DB Latency in Production',
    content: 'PostgreSQL queries are exceeding 200ms during peak load, affecting dashboard refresh rates.',
    reportedBy: 'Elena Glass',
    reporterAvatar: 'https://i.pravatar.cc/150?u=elena',
    createdAt: Date.now() - 3600000 * 2
  },
  {
    id: '6',
    category: 'discussion',
    author: 'Aria Stark',
    authorAvatar: 'https://i.pravatar.cc/150?u=aria',
    title: 'Should we reconsider the sidebar navigation on tablets?',
    content: 'User feedback from the latest beta suggests the sidebar takes up too much real estate on 10-inch screens.',
    votes: 14,
    replies: 8,
    createdAt: Date.now() - 3600000 * 2
  }
];

const VIEW_LABELS: Record<ActiveView, string> = {
  all: 'All Meetings',
  action: 'Action Items',
  decision: 'Decisions',
  discussion: 'Discussions',
  problem: 'Problems',
};

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem('debrief_notes');
    return saved ? JSON.parse(saved) : INITIAL_NOTES;
  });
  const [isInputOpen, setIsInputOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState<ActiveView>('all');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    localStorage.setItem('debrief_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.altKey && e.key === 'n') || (e.metaKey && e.key === 'k')) {
        e.preventDefault();
        setIsInputOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const addNote = (newNote: Note) => {
    setNotes([newNote, ...notes]);
    setActiveView(newNote.category);
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  const searchFiltered = notes.filter(n =>
    n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    n.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const visibleNotes = activeView === 'all'
    ? searchFiltered
    : searchFiltered.filter(n => n.category === activeView);

  const counts: Record<ActiveView, number> = {
    all: searchFiltered.length,
    action: searchFiltered.filter(n => n.category === 'action').length,
    decision: searchFiltered.filter(n => n.category === 'decision').length,
    problem: searchFiltered.filter(n => n.category === 'problem').length,
    discussion: searchFiltered.filter(n => n.category === 'discussion').length,
  };

  const handleViewChange = (view: ActiveView) => {
    setActiveView(view);
    setSearchQuery('');
  };

  const categoryAccentClass = {
    all: 'bg-gray-100 text-gray-600',
    action: 'bg-blue-50 text-blue-600',
    decision: 'bg-green-50 text-green-600',
    problem: 'bg-red-50 text-red-600',
    discussion: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="min-h-screen bg-app-bg text-app-text-main">
      <TopBar
        onSearch={setSearchQuery}
        searchQuery={searchQuery}
        activeView={activeView}
        viewLabel={VIEW_LABELS[activeView]}
        onToggleSidebar={() => setSidebarOpen(v => !v)}
        sidebarOpen={sidebarOpen}
      />
      <Sidebar
        onNewNote={() => setIsInputOpen(true)}
        activeView={activeView}
        onViewChange={handleViewChange}
        counts={counts}
        isOpen={sidebarOpen}
      />

      <main
        className="transition-all duration-300 pt-24 px-10 pb-20 max-w-7xl mx-auto flex gap-12"
        style={{ marginLeft: sidebarOpen ? '256px' : '0' }}
      >
        <div className="flex-1 min-w-0">
          <header className="mb-12">
            <div className="flex items-center gap-3 mb-5">
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full ${categoryAccentClass[activeView]}`}>
                {VIEW_LABELS[activeView]}
                <span className="ml-0.5 font-mono opacity-70">{counts[activeView]}</span>
              </span>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-8">Debrief </h1>
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <Calendar size={14} />
                April 25, 2026
              </div>
              <div className="flex items-center gap-2">
                <Users size={14} />
               
              </div>
            </div>
          </header>

          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-6">
              {activeView === 'all' ? 'Live Categorization' : VIEW_LABELS[activeView]}
            </h3>

            {visibleNotes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-24 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                  <Plus size={26} className="text-gray-400" />
                </div>
                <p className="text-sm font-semibold text-gray-600 mb-1">
                  {searchQuery ? 'No results found' : `No ${VIEW_LABELS[activeView].toLowerCase()} yet`}
                </p>
                <p className="text-xs text-gray-400">
                  {searchQuery ? 'Try a different search term' : 'Click + to add your first note'}
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence mode="popLayout">
                  {visibleNotes.map(note => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      key={note.id}
                    >
                      <NoteCard note={note} onDelete={deleteNote} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>

        {/* Right Insight Sidebar */}
        <aside className="w-72 hidden xl:flex flex-col border-l border-gray-200 pl-10 sticky top-24 self-start h-[calc(100vh-8rem)]">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-5">Summary</h3>
          <div className="space-y-2 mb-12">
            {([
              { view: 'action' as ActiveView, label: 'Actions', color: 'bg-blue-50 text-blue-600', ring: 'ring-blue-200' },
              { view: 'decision' as ActiveView, label: 'Decisions', color: 'bg-green-50 text-green-600', ring: 'ring-green-200' },
              { view: 'problem' as ActiveView, label: 'Problems', color: 'bg-red-50 text-red-600', ring: 'ring-red-200' },
              { view: 'discussion' as ActiveView, label: 'Discussions', color: 'bg-purple-50 text-purple-600', ring: 'ring-purple-200' },
            ]).map(({ view, label, color, ring }) => (
              <button
                key={view}
                onClick={() => handleViewChange(view)}
                className={`w-full flex justify-between items-center bg-white p-3 rounded-lg border transition-all text-left cursor-pointer ${
                  activeView === view
                    ? `border-transparent ring-1 ${ring} shadow-sm`
                    : 'border-gray-100 hover:border-gray-200 hover:shadow-sm'
                }`}
              >
                <span className="text-xs text-gray-500 font-medium">{label}</span>
                <span className={`font-bold text-[10px] px-2 py-0.5 rounded ${color}`}>{counts[view]}</span>
              </button>
            ))}
          </div>

          <div className="mt-auto">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-4">Shortcuts</h3>
            <div className="grid grid-cols-1 gap-2">
              <div className="bg-gray-100 p-2 rounded flex justify-between">
                <span className="text-[10px] text-gray-500 uppercase font-semibold">New Note</span>
                <span className="text-[10px] font-mono text-gray-400">⌥N</span>
              </div>
              <div className="bg-gray-100 p-2 rounded flex justify-between">
                <span className="text-[10px] text-gray-500 uppercase font-semibold">Search</span>
                <span className="text-[10px] font-mono text-gray-400">⌘K</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      <button
        onClick={() => setIsInputOpen(true)}
        className="fixed bottom-10 right-10 w-14 h-14 bg-blue-600 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-50"
      >
        <Plus size={24} />
      </button>

      <GroupChat />

      <NoteInput
        isOpen={isInputOpen}
        onClose={() => setIsInputOpen(false)}
        onSave={addNote}
      />
    </div>
  );
}
