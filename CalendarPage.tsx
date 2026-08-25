import { useState, useEffect, useCallback } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, isToday, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { getEntries } from '../api';
import Layout from '../components/Layout';
import JournalEditor from '../components/JournalEditor';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MOODS: Record<string, string> = {
  '😊 Happy': '😊',
  '😌 Calm': '😌',
  '😐 Neutral': '😐',
  '😢 Sad': '😢',
  '😤 Stressed': '😤',
};

type Entry = {
  id: string;
  date: string;
  entry: string;
  mood: string;
};

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const monthStr = format(currentMonth, 'yyyy-MM');
      const res = await getEntries({ month: monthStr });
      setEntries(res.entries as Entry[]);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const startDow = getDay(startOfMonth(currentMonth));

  const getEntryForDate = (d: Date) => {
    const ds = format(d, 'yyyy-MM-dd');
    return entries.find((e) => e.date === ds);
  };

  return (
    <Layout>
      {selectedDate ? (
        <JournalEditor
          date={selectedDate}
          existingEntry={getEntryForDate(selectedDate)}
          onClose={() => setSelectedDate(null)}
          onSaved={fetchEntries}
        />
      ) : (
        <div>
          {/* Month nav */}
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" size="icon" onClick={() => setCurrentMonth((m) => subMonths(m, 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-lg font-semibold">{format(currentMonth, 'MMMM yyyy')}</h2>
            <Button variant="ghost" size="icon" onClick={() => setCurrentMonth((m) => addMonths(m, 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Weekday header */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-[11px] font-medium text-muted-foreground py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startDow }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {days.map((day) => {
              const entry = getEntryForDate(day);
              const today = isToday(day);
              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`relative aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 text-sm transition-colors hover:bg-accent ${
                    today ? 'ring-2 ring-primary ring-offset-1 ring-offset-background font-semibold' : ''
                  } ${entry ? 'bg-primary/8' : ''}`}
                >
                  <span className={today ? 'text-primary' : 'text-foreground'}>{format(day, 'd')}</span>
                  {entry && (
                    <span className="text-xs leading-none">{MOODS[entry.mood] || '✏️'}</span>
                  )}
                </button>
              );
            })}
          </div>

          {loading && (
            <div className="mt-4 text-center text-xs text-muted-foreground animate-pulse">Loading entries...</div>
          )}
        </div>
      )}
    </Layout>
  );
}
