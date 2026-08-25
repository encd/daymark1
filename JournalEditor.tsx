import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import { toast } from 'sonner';
import { saveEntry, deleteEntry } from '../api';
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

const MOODS = [
  { value: '😊 Happy', emoji: '😊', label: 'Happy' },
  { value: '😌 Calm', emoji: '😌', label: 'Calm' },
  { value: '😐 Neutral', emoji: '😐', label: 'Neutral' },
  { value: '😢 Sad', emoji: '😢', label: 'Sad' },
  { value: '😤 Stressed', emoji: '😤', label: 'Stressed' },
];

type Props = {
  date: Date;
  existingEntry?: { id: string; entry: string; mood: string } | null;
  onClose: () => void;
  onSaved: () => void;
};

export default function JournalEditor({ date, existingEntry, onClose, onSaved }: Props) {
  const [text, setText] = useState(existingEntry?.entry || '');
  const [mood, setMood] = useState(existingEntry?.mood || '');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const dateStr = format(date, 'yyyy-MM-dd');

  const handleSave = async () => {
    if (!text.trim()) {
      toast.error('Please write something first');
      return;
    }
    setSaving(true);
    try {
      await saveEntry({ date: dateStr, entry: text.trim(), mood: mood || undefined });
      toast.success('Entry saved!');
      onSaved();
      onClose();
    } catch {
      toast.error('Could not save entry');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!existingEntry) return;
    setDeleting(true);
    try {
      await deleteEntry({ id: existingEntry.id });
      toast.success('Entry deleted');
      onSaved();
      onClose();
    } catch {
      toast.error('Could not delete entry');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <button onClick={onClose} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <h2 className="text-base font-semibold">{format(date, 'EEEE, MMMM d, yyyy')}</h2>
        <div className="w-12" />
      </div>

      {/* Mood picker */}
      <div className="mb-4">
        <p className="text-xs text-muted-foreground mb-2">How are you feeling?</p>
        <div className="flex gap-2">
          {MOODS.map((m) => (
            <button
              key={m.value}
              onClick={() => setMood(mood === m.value ? '' : m.value)}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-xs transition-colors ${
                mood === m.value
                  ? 'bg-primary/10 ring-1 ring-primary'
                  : 'bg-secondary hover:bg-accent'
              }`}
            >
              <span className="text-lg">{m.emoji}</span>
              <span className="text-muted-foreground">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Text area */}
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write about your day..."
        className="min-h-[200px] text-sm resize-none bg-card"
        autoFocus
      />

      {/* Actions */}
      <div className="flex items-center justify-between mt-4">
        <div>
          {existingEntry && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-destructive gap-1.5">
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                  <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} disabled={deleting}>
                    {deleting ? 'Deleting...' : 'Delete'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
        <Button onClick={handleSave} disabled={saving} size="sm">
          {saving ? 'Saving...' : existingEntry ? 'Update' : 'Save'}
        </Button>
      </div>
    </div>
  );
}
