import { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { getEntries, deleteEntry } from '../api';
import { toast } from 'sonner';
import { Trash2, Search } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@project/components/ui/alert-dialog';
import Layout from '../components/Layout';

type Entry = {
  id: string;
  date: string;
  entry: string;
  mood: string;
  createdAt: string;
};

const MOODS: Record<string, string> = {
  '😊 Happy': '😊',
  '😌 Calm': '😌',
  '😐 Neutral': '😐',
  '😢 Sad': '😢',
  '😤 Stressed': '😤',
};

export default function OverviewPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getEntries({});
      setEntries(res.entries as Entry[]);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const filtered = entries.filter((e) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return e.entry?.toLowerCase().includes(q) || e.date?.includes(q) || e.mood?.toLowerCase().includes(q);
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteEntry({ id });
      toast.success('Entry deleted');
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch {
      toast.error('Could not delete');
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold">All Entries</h2>
        <span className="text-xs text-muted-foreground">{entries.length} entries</span>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search entries..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 text-sm bg-card"
        />
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">
          {search ? 'No matching entries found' : 'No journal entries yet. Go to Calendar and start writing!'}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <EntryCard key={entry.id} entry={entry} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </Layout>
  );
}

function EntryCard({ entry, onDelete }: { entry: Entry; onDelete: (id: string) => void }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 group">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{format(new Date(entry.date + 'T00:00:00'), 'MMM d, yyyy')}</span>
          <span className="text-xs text-muted-foreground">{format(new Date(entry.date + 'T00:00:00'), 'EEEE')}</span>
          {entry.mood && <span className="text-sm">{MOODS[entry.mood] || ''}</span>}
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
              <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(entry.id)}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 whitespace-pre-wrap">{entry.entry}</p>
    </div>
  );
}
