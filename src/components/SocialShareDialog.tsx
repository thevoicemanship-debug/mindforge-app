import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface SocialShareDialogProps {
  open: boolean;
  onClose: () => void;
  shareData?: {
    title?: string;
    text?: string;
    score?: number;
    area?: string;
  };
}

export default function SocialShareDialog({ open, onClose, shareData }: SocialShareDialogProps) {
  const appUrl = window.location.origin;
  const shareText = shareData?.score
    ? `🧠 I scored ${shareData.score}% in ${shareData.area} on MindForge! Train your brain too:`
    : '🧠 I\'m training my brain with MindForge! Join me and boost your cognitive fitness:';
  const shareUrl = appUrl;

  const shareLinks = [
    {
      name: 'X (Twitter)',
      icon: '𝕏',
      color: 'bg-foreground text-background',
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'Facebook',
      icon: '📘',
      color: 'bg-[hsl(221,44%,41%)] text-[hsl(0,0%,100%)]',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
    },
    {
      name: 'LinkedIn',
      icon: '💼',
      color: 'bg-[hsl(210,80%,35%)] text-[hsl(0,0%,100%)]',
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'WhatsApp',
      icon: '💬',
      color: 'bg-[hsl(142,70%,40%)] text-[hsl(0,0%,100%)]',
      url: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      toast.success('Copied to clipboard!');
    } catch {
      toast.error('Failed to copy');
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
          className="bg-card rounded-2xl p-6 w-full max-w-sm shadow-soft border border-border space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-foreground">Share MindForge</h2>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg">✕</button>
          </div>

          <p className="text-sm text-muted-foreground">{shareText}</p>

          <div className="grid grid-cols-2 gap-3">
            {shareLinks.map(link => (
              <a
                key={link.name}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`${link.color} px-4 py-3 rounded-xl text-sm font-medium text-center transition-all hover:opacity-90 hover:scale-[1.02]`}
              >
                {link.icon} {link.name}
              </a>
            ))}
          </div>

          <button
            onClick={copyLink}
            className="w-full py-3 rounded-xl bg-muted text-foreground text-sm font-medium hover:bg-accent transition-colors border border-border"
          >
            📋 Copy Link
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
