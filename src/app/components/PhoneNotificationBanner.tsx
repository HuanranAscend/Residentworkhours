import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'motion/react';
import { useNavigate } from 'react-router';
import medHubLogo from 'figma:asset/134a897004faa87e949c881b0f7a58093546049a.png';

interface Props {
  hoursLogged: number;
  daysLogged: number;
  /** Optional external trigger — increment this to re-show the banner */
  triggerKey?: number;
}

const WEEK_END_LABEL = 'Sun, Apr 27';

export function PhoneNotificationBanner({ hoursLogged, daysLogged, triggerKey = 0 }: Props) {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();

  // y drag value — used to track swipe-up-to-dismiss
  const y = useMotionValue(0);
  // fade based on how far up the card is dragged
  const opacity = useTransform(y, [-80, 0], [0, 1]);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  // Show after 2 s whenever triggerKey changes
  useEffect(() => {
    setVisible(false);
    const t = setTimeout(() => {
      y.set(0);
      setVisible(true);
    }, 2000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerKey]);

  // Auto-dismiss after 7 s
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(dismiss, 7000);
    return () => clearTimeout(t);
  }, [visible, dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="notif"
          initial={{ y: -80, opacity: 0, scale: 0.96 }}
          animate={{ y: 0,   opacity: 1, scale: 1 }}
          exit={{ y: -80, opacity: 0, scale: 0.96, transition: { duration: 0.25, ease: 'easeIn' } }}
          transition={{ type: 'spring', stiffness: 380, damping: 30, mass: 0.9 }}
          // Drag to dismiss upward
          drag="y"
          dragConstraints={{ top: -120, bottom: 10 }}
          dragElastic={{ top: 0.4, bottom: 0.05 }}
          style={{ y, opacity, position: 'absolute', top: 58, left: 10, right: 10, zIndex: 90 }}
          onDragEnd={(_, info) => {
            if (info.offset.y < -48 || info.velocity.y < -300) dismiss();
            else y.set(0);
          }}
          onClick={() => { navigate('/work-hours'); dismiss(); }}
        >
          {/* ── Notification card ──────────────────────────────────── */}
          <div
            style={{
              background: 'rgba(242,242,247,0.92)',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              borderRadius: 20,
              boxShadow: '0 10px 40px rgba(0,0,0,0.22), 0 1px 0 rgba(255,255,255,0.55) inset, 0 0 0 0.5px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >

            {/* ── App meta row ───────────────────────────────────── */}
            <div className="flex items-center gap-2 px-3 pt-2.5 pb-1">
              {/* App icon — MedHub logo on navy */}
              <div
                className="shrink-0 flex items-center justify-center"
                style={{
                  width: 22, height: 22, borderRadius: 6,
                  background: '#1b3950', padding: 3,
                }}
              >
                <img
                  src={medHubLogo}
                  alt="MedHub"
                  style={{ width: '100%', height: 'auto', filter: 'brightness(0) invert(1)' }}
                />
              </div>

              {/* App name */}
              <span style={{ fontSize: 12, fontWeight: 600, color: '#3c3c3e', flex: 1, fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif', letterSpacing: '-0.1px' }}>
                MEDHUB
              </span>

              {/* Timestamp */}
              <span style={{ fontSize: 12, color: '#636366', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                now
              </span>

            </div>

            {/* ── Notification body ─────────────────────────────── */}
            <div className="px-3 pb-3">
              {/* Title */}
              <p style={{ fontSize: 13, fontWeight: 600, color: '#1c1c1e', lineHeight: 1.35, fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                Time to submit your hours
              </p>
              {/* Body */}
              <p style={{ fontSize: 12, color: '#3c3c3e', marginTop: 3, lineHeight: 1.45, fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
                You have until midnight Sunday. Tap to review and submit.
              </p>
            </div>

          </div>

          {/* Swipe-to-dismiss hint */}
          <div className="flex justify-center mt-1.5">
            <div style={{ width: 36, height: 3, borderRadius: 2, background: 'rgba(0,0,0,0.18)' }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
