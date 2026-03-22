import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAdminRole } from '@/hooks/useAdminRole';
import { toast } from 'sonner';

type AdminTab = 'feedback' | 'users' | 'messages' | 'settings';

interface FeedbackItem {
  id: string;
  user_id: string;
  user_email: string | null;
  user_name: string | null;
  type: string;
  message: string;
  status: string;
  admin_response: string | null;
  created_at: string;
}

interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: string;
  brain_dominance: string;
  created_at: string;
}

export default function AdminConsole({ onBack }: { onBack: () => void }) {
  const { isAdmin, loading } = useAdminRole();
  const [tab, setTab] = useState<AdminTab>('feedback');
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackItem | null>(null);
  const [responseText, setResponseText] = useState('');
  const [sending, setSending] = useState(false);
  const [feedbackFilter, setFeedbackFilter] = useState<'all' | 'new' | 'responded'>('all');

  useEffect(() => {
    if (!isAdmin) return;
    loadFeedback();
    loadUsers();
  }, [isAdmin]);

  const loadFeedback = async () => {
    const { data } = await (supabase.from('feedback_submissions') as any)
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setFeedback(data);
  };

  const loadUsers = async () => {
    const { data } = await supabase.from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setUsers(data as UserProfile[]);
  };

  const handleRespond = async () => {
    if (!selectedFeedback || !responseText.trim()) return;
    setSending(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-actions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({
            action: 'respond_feedback',
            feedbackId: selectedFeedback.id,
            response: responseText.trim(),
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      toast.success('Response sent! User will receive it in-app and via email.');
      setResponseText('');
      setSelectedFeedback(null);
      loadFeedback();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send response');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><div className="animate-pulse text-2xl">🔐</div></div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <p className="text-4xl">🚫</p>
          <h2 className="text-xl font-bold text-foreground">Access Denied</h2>
          <p className="text-muted-foreground text-sm">You don't have admin privileges.</p>
          <button onClick={onBack} className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold">Go Back</button>
        </div>
      </div>
    );
  }

  const filteredFeedback = feedback.filter(f =>
    feedbackFilter === 'all' ? true : f.status === feedbackFilter
  );

  const tabs: { id: AdminTab; icon: string; label: string }[] = [
    { id: 'feedback', icon: '💬', label: 'Feedback' },
    { id: 'users', icon: '👥', label: 'Users' },
    { id: 'messages', icon: '📨', label: 'Messages' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="text-muted-foreground hover:text-foreground text-sm">← Back</button>
            <div className="flex items-center gap-2">
              <span className="text-xl">🛡️</span>
              <span className="font-display font-bold text-lg text-foreground">Admin Console</span>
            </div>
          </div>
          <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-500">Admin</span>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Total Users</p>
            <p className="text-2xl font-bold text-foreground">{users.length}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">New Feedback</p>
            <p className="text-2xl font-bold text-amber-500">{feedback.filter(f => f.status === 'new').length}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Responded</p>
            <p className="text-2xl font-bold text-emerald-500">{feedback.filter(f => f.status === 'responded').length}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">Total Feedback</p>
            <p className="text-2xl font-bold text-foreground">{feedback.length}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                tab === t.id ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}
            >{t.icon} {t.label}</button>
          ))}
        </div>

        {/* Feedback Tab */}
        {tab === 'feedback' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {(['all', 'new', 'responded'] as const).map(f => (
                <button key={f} onClick={() => setFeedbackFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    feedbackFilter === f ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >{f.charAt(0).toUpperCase() + f.slice(1)}</button>
              ))}
            </div>

            {filteredFeedback.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">No feedback yet</div>
            ) : (
              <div className="space-y-3">
                {filteredFeedback.map(f => (
                  <motion.div key={f.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-card rounded-xl border border-border p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          f.type === 'Bug Report' ? 'bg-red-500/10 text-red-500' :
                          f.type === 'Feature Request' ? 'bg-blue-500/10 text-blue-500' :
                          'bg-amber-500/10 text-amber-500'
                        }`}>{f.type}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          f.status === 'new' ? 'bg-amber-500/10 text-amber-500' : 'bg-emerald-500/10 text-emerald-500'
                        }`}>{f.status}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{new Date(f.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-foreground">{f.message}</p>
                    <p className="text-xs text-muted-foreground">From: {f.user_name || 'Anonymous'} ({f.user_email || 'No email'})</p>

                    {f.admin_response && (
                      <div className="mt-2 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                        <p className="text-xs text-muted-foreground mb-1">Admin Response:</p>
                        <p className="text-sm text-foreground">{f.admin_response}</p>
                      </div>
                    )}

                    {f.status === 'new' && (
                      <button onClick={() => { setSelectedFeedback(f); setResponseText(''); }}
                        className="text-xs text-primary font-medium hover:underline">
                        Reply →
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            )}

            {/* Response modal */}
            <AnimatePresence>
              {selectedFeedback && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm flex items-center justify-center p-4"
                  onClick={() => setSelectedFeedback(null)}>
                  <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                    onClick={e => e.stopPropagation()}
                    className="bg-card rounded-2xl p-6 w-full max-w-lg shadow-lg border border-border space-y-4">
                    <h3 className="font-display font-bold text-lg text-foreground">Respond to {selectedFeedback.type}</h3>
                    <div className="p-3 rounded-lg bg-muted">
                      <p className="text-xs text-muted-foreground mb-1">From: {selectedFeedback.user_name} ({selectedFeedback.user_email})</p>
                      <p className="text-sm text-foreground">{selectedFeedback.message}</p>
                    </div>
                    <textarea value={responseText} onChange={e => setResponseText(e.target.value)}
                      rows={4} placeholder="Type your response..."
                      className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none text-sm" />
                    <p className="text-xs text-muted-foreground">Response will be sent as an in-app message and via email.</p>
                    <div className="flex gap-3">
                      <button onClick={() => setSelectedFeedback(null)} className="flex-1 py-2 rounded-xl bg-muted text-muted-foreground text-sm font-medium">Cancel</button>
                      <button onClick={handleRespond} disabled={!responseText.trim() || sending}
                        className={`flex-1 py-2 rounded-xl text-sm font-bold ${responseText.trim() && !sending ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground cursor-not-allowed'}`}>
                        {sending ? 'Sending…' : 'Send Response'}
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 text-xs text-muted-foreground font-medium">Name</th>
                  <th className="text-left p-3 text-xs text-muted-foreground font-medium">Age</th>
                  <th className="text-left p-3 text-xs text-muted-foreground font-medium">Gender</th>
                  <th className="text-left p-3 text-xs text-muted-foreground font-medium">Brain</th>
                  <th className="text-left p-3 text-xs text-muted-foreground font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="p-3 text-foreground font-medium">{u.name || '—'}</td>
                    <td className="p-3 text-muted-foreground">{u.age}</td>
                    <td className="p-3 text-muted-foreground capitalize">{u.gender}</td>
                    <td className="p-3 text-muted-foreground capitalize">{u.brain_dominance}</td>
                    <td className="p-3 text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <p className="text-center py-8 text-muted-foreground">No users found</p>}
          </div>
        )}

        {/* Messages Tab */}
        {tab === 'messages' && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Messages are sent via the Feedback response system.</p>
            <p className="text-xs text-muted-foreground mt-2">When you reply to feedback, users receive in-app messages and email notifications.</p>
          </div>
        )}

        {/* Settings Tab */}
        {tab === 'settings' && (
          <div className="space-y-4">
            <div className="bg-card rounded-xl border border-border p-5 space-y-3">
              <h3 className="font-display font-bold text-foreground">Admin Privileges</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> Bypass subscription paywalls</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> Access all meditation Deep Dives for free</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> View and respond to user feedback</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> View all user profiles</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> Send in-app messages to users</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> Manage user roles</li>
              </ul>
            </div>
            <div className="bg-card rounded-xl border border-border p-5 space-y-3">
              <h3 className="font-display font-bold text-foreground">Security</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> Role verified via server-side SECURITY DEFINER function</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> No client-side role storage — tamper-proof</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> All admin API calls re-verify JWT + role</li>
                <li className="flex items-center gap-2"><span className="text-emerald-500">✓</span> RLS policies enforce data access boundaries</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
