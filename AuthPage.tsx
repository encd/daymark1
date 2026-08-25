import { FormEvent, useState } from 'react';
import { ArrowLeft, LockKeyhole, Mail, UserPlus } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';

type Mode = 'login' | 'register' | 'reset';

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return toast.error('Please enter your email');

    setLoading(true);
    try {
      if (mode === 'register') {
        if (password.length < 6) {
          toast.error('Password must be at least 6 characters');
          return;
        }
        if (password !== confirmPassword) {
          toast.error('Passwords do not match');
          return;
        }
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success('Account created. Check your email to confirm your account.');
        setMode('login');
        setPassword('');
        setConfirmPassword('');
      } else if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/?reset=1`,
        });
        if (error) throw error;
        toast.success('Password reset link sent to your email.');
        setMode('login');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const title = mode === 'register' ? 'Create your account' : mode === 'reset' ? 'Reset your password' : 'Welcome back';
  const subtitle = mode === 'register' ? 'Start keeping your days in one private place.' : mode === 'reset' ? 'We will send you a secure reset link.' : 'Sign in to continue to your journal.';

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-3xl mb-3">📓</div>
          <h1 className="text-xl font-semibold">Journal</h1>
          <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-semibold">{title}</h2>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="pl-9" placeholder="you@example.com" />
              </div>
            </div>

            {mode !== 'reset' && (
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} className="pl-9" placeholder="••••••••" />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div className="space-y-1.5">
                <Label htmlFor="confirm-password">Confirm password</Label>
                <Input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" />
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'register' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-5 text-center text-xs text-muted-foreground space-y-3">
            {mode === 'login' && (
              <>
                <button type="button" className="hover:text-foreground transition-colors" onClick={() => setMode('reset')}>Forgot password?</button>
                <div>
                  Don't have an account?{' '}
                  <button type="button" className="text-foreground font-medium hover:underline" onClick={() => setMode('register')}>Create one</button>
                </div>
              </>
            )}
            {mode === 'register' && (
              <div>
                Already have an account?{' '}
                <button type="button" className="text-foreground font-medium hover:underline" onClick={() => setMode('login')}>Sign in</button>
              </div>
            )}
            {mode === 'reset' && (
              <button type="button" className="inline-flex items-center gap-1 hover:text-foreground transition-colors" onClick={() => setMode('login')}>
                <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
              </button>
            )}
          </div>
        </div>

        {mode === 'register' && (
          <p className="mt-4 text-center text-[11px] text-muted-foreground inline-flex w-full justify-center items-center gap-1">
            <UserPlus className="h-3.5 w-3.5" /> Your journal stays protected by your account.
          </p>
        )}
      </div>
    </div>
  );
}
