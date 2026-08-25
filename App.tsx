import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from '@project/components/ui/sonner';
import CalendarPage from './pages/CalendarPage';
import OverviewPage from './pages/OverviewPage';
import AuthPage from './pages/AuthPage';
import { supabase } from './lib/supabase';

export default function App(){
  const [session, setSession] = useState<any>(undefined);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  if (session === undefined) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-muted-foreground text-sm">Loading...</div></div>;
  }

  return <><Toaster/>{session ? <BrowserRouter><Routes><Route path="/" element={<CalendarPage/>}/><Route path="/overview" element={<OverviewPage/>}/></Routes></BrowserRouter> : <AuthPage/>}</>;
}
