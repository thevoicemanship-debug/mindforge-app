import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const fetchNotifications = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from('user_notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) setNotifications(data as Notification[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Also check admin_messages for unread
  useEffect(() => {
    const checkAdminMessages = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('admin_messages')
        .select('id, subject, message, created_at, is_read')
        .eq('to_user_id', user.id)
        .eq('is_read', false);

      if (data && data.length > 0) {
        const adminNotifs: Notification[] = data.map(m => ({
          id: m.id,
          title: m.subject || 'Message from Admin',
          message: m.message,
          type: 'admin',
          is_read: m.is_read ?? false,
          created_at: m.created_at,
        }));
        setNotifications(prev => {
          const existingIds = new Set(prev.map(n => n.id));
          const newOnes = adminNotifs.filter(n => !existingIds.has(n.id));
          return [...newOnes, ...prev];
        });
      }
    };
    checkAdminMessages();
  }, []);

  const markAsRead = async (id: string, type: string) => {
    if (type === 'admin') {
      await supabase.from('admin_messages').update({ is_read: true }).eq('id', id);
    } else {
      await supabase.from('user_notifications').update({ is_read: true }).eq('id', id);
    }
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const markAllRead = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('user_notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false);
    await supabase.from('admin_messages').update({ is_read: true }).eq('to_user_id', user.id).eq('is_read', false);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case 'achievement': return '🏅';
      case 'streak': return '🔥';
      case 'admin': return '📩';
      case 'tip': return '💡';
      default: return '🔔';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm hover:bg-accent transition-colors relative"
        title="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute right-0 top-10 z-50 w-80 max-h-96 bg-card rounded-2xl shadow-lg border border-border overflow-hidden"
            >
              <div className="p-3 border-b border-border flex items-center justify-between">
                <h4 className="text-sm font-bold text-foreground">Notifications</h4>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-primary hover:underline">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="overflow-y-auto max-h-72">
                {loading ? (
                  <p className="p-4 text-center text-sm text-muted-foreground">Loading...</p>
                ) : notifications.length === 0 ? (
                  <div className="p-6 text-center">
                    <span className="text-2xl">🔕</span>
                    <p className="text-sm text-muted-foreground mt-2">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map(n => (
                    <button
                      key={n.id}
                      onClick={() => markAsRead(n.id, n.type)}
                      className={`w-full text-left p-3 border-b border-border/50 hover:bg-muted/50 transition-colors ${!n.is_read ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex gap-2">
                        <span className="text-lg flex-shrink-0">{typeIcon(n.type)}</span>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${!n.is_read ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                            {n.title}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{n.message}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{timeAgo(n.created_at)}</p>
                        </div>
                        {!n.is_read && <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1" />}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
