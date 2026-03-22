import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface FeedbackDialogProps {
  open: boolean;
  onClose: () => void;
  userName?: string;
  userEmail?: string;
}

type FeedbackType = 'Feedback' | 'Bug Report' | 'Feature Request';

export default function FeedbackDialog({ open, onClose, userName, userEmail }: FeedbackDialogProps) {
  const [type, setType] = useState<FeedbackType>('Feedback');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const types: { value: FeedbackType; icon: string }[] = [
    { value: 'Feedback', icon: '💬' },
    { value: 'Bug Report', icon: '🐛' },
    { value: 'Feature Request', icon: '✨' },
  ];

  const handleSend = async () => {
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }
    setSending(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      // Save to database for admin console
      if (user) {
        await (supabase.from('feedback_submissions') as any).insert({
          user_id: user.id,
          user_email: userEmail,
          user_name: userName,
          type,
          message: message.trim(),
          status: 'new',
        });
      }

      // Also send email notification
      const { error } = await supabase.functions.invoke('send-feedback', {
        body: { type, message: message.trim(), userEmail, userName },
      });
      if (error) console.warn('Email send failed, but feedback was saved');

      toast.success('Thank you for your feedback! 🎉');
      setMessage('');
      onClose();
    } catch {
      toast.error('Failed to send. Please try again.');
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={e => e.stopPropagation()}
          className="bg-card rounded-2xl p-6 w-full max-w-md shadow-soft border border-border space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-foreground">Share Feedback</h2>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg">✕</button>
          </div>

          <div className="flex gap-2">
            {types.map(t => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className={`flex-1 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  type === t.value
                    ? 'gradient-warm text-primary-foreground shadow-warm'
                    : 'bg-muted text-muted-foreground hover:bg-accent'
                }`}
              >
                {t.icon} {t.value}
              </button>
            ))}
          </div>

          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder={
              type === 'Bug Report'
                ? 'Describe the bug: what happened, what you expected, and steps to reproduce…'
                : type === 'Feature Request'
                ? "Describe the feature you'd like to see…"
                : 'Share your thoughts, suggestions, or experience…'
            }
            className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none text-sm"
          />

          <p className="text-xs text-muted-foreground">
            Your message will be reviewed by the MindForge team.
          </p>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-muted text-muted-foreground text-sm font-medium hover:bg-accent transition-colors border border-border"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={!message.trim() || sending}
              className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${
                message.trim() && !sending
                  ? 'gradient-warm text-primary-foreground shadow-warm hover:shadow-lg'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              }`}
            >
              {sending ? 'Sending…' : 'Send'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
