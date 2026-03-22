import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface InviteFriendsDialogProps {
  open: boolean;
  onClose: () => void;
  userName?: string;
}

export default function InviteFriendsDialog({ open, onClose, userName }: InviteFriendsDialogProps) {
  const [emails, setEmails] = useState('');
  const [sending, setSending] = useState(false);

  const appUrl = window.location.origin;
  const inviteText = `${userName || 'A friend'} invites you to train your brain with MindForge! 🧠 Join here: ${appUrl}`;

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteText);
      toast.success('Invite link copied!');
    } catch {
      toast.error('Failed to copy');
    }
  };

  const sendEmailInvites = () => {
    const emailList = emails.split(/[,;\n]+/).map(e => e.trim()).filter(Boolean);
    if (emailList.length === 0) {
      toast.error('Enter at least one email address');
      return;
    }

    // Open mailto with all addresses
    const subject = encodeURIComponent(`${userName || 'Your friend'} invites you to MindForge 🧠`);
    const body = encodeURIComponent(
      `Hey!\n\n${userName || 'I'} have been training my brain with MindForge and thought you'd enjoy it too!\n\n` +
      `It's a cognitive fitness app with fun exercises for memory, attention, logic, and more.\n\n` +
      `Join here: ${appUrl}\n\nSee you there! 🧠`
    );
    const mailto = `mailto:${emailList.join(',')}?subject=${subject}&body=${body}`;
    window.open(mailto, '_blank');
    toast.success(`Opening email for ${emailList.length} friend${emailList.length > 1 ? 's' : ''}!`);
    setEmails('');
  };

  const shareVia = [
    {
      name: 'WhatsApp',
      icon: '💬',
      url: `https://wa.me/?text=${encodeURIComponent(inviteText)}`,
    },
    {
      name: 'Telegram',
      icon: '✈️',
      url: `https://t.me/share/url?url=${encodeURIComponent(appUrl)}&text=${encodeURIComponent(inviteText)}`,
    },
  ];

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
            <h2 className="font-display font-bold text-lg text-foreground">🎉 Invite Friends</h2>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg">✕</button>
          </div>

          <p className="text-sm text-muted-foreground">
            Train your brain together! Invite friends to join MindForge and compete on the leaderboard.
          </p>

          {/* Email invite */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Invite via Email</label>
            <textarea
              value={emails}
              onChange={e => setEmails(e.target.value)}
              rows={2}
              placeholder="Enter email addresses (comma-separated)"
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all resize-none text-sm"
            />
            <button
              onClick={sendEmailInvites}
              className="w-full py-2.5 rounded-xl gradient-warm text-primary-foreground text-sm font-bold shadow-warm hover:shadow-lg transition-all"
            >
              📧 Send Email Invites
            </button>
          </div>

          {/* Shareable link */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-foreground">Shareable Link</label>
            <button
              onClick={copyInviteLink}
              className="w-full py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium hover:bg-accent transition-colors border border-border"
            >
              📋 Copy Invite Link
            </button>
          </div>

          {/* Messaging apps */}
          <div className="flex gap-3">
            {shareVia.map(s => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 rounded-xl bg-muted text-foreground text-sm font-medium text-center hover:bg-accent transition-colors border border-border"
              >
                {s.icon} {s.name}
              </a>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
