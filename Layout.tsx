import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Button } from '@project/components/ui/button';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-foreground font-semibold text-lg">
            <span className="text-xl">📓</span>
            <span>Journal</span>
          </Link>

          <div className="flex items-center gap-1">
            <Link to="/">
              <Button
                variant={location.pathname === '/' ? 'secondary' : 'ghost'}
                size="sm"
                className="gap-1.5 text-xs"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Calendar
              </Button>
            </Link>
            <Link to="/overview">
              <Button
                variant={location.pathname === '/overview' ? 'secondary' : 'ghost'}
                size="sm"
                className="gap-1.5 text-xs"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Overview
              </Button>
            </Link>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground ml-2" onClick={() => supabase.auth.signOut()}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
