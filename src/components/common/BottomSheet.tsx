import React, { useEffect, useState } from 'react';
import { animate, motion, useMotionValue, type PanInfo } from 'framer-motion';
import { ChevronDown, ChevronUp, X } from 'lucide-react';

export type SheetSnap = 'peek' | 'half' | 'full';

interface BottomSheetProps {
  /** Whether sheet is mounted/open */
  open: boolean;
  /** Optional dismiss handler (for modal filter sheets) */
  onClose?: () => void;
  /** Initial snap point */
  initialSnap?: SheetSnap;
  /** Controlled snap change notification */
  onSnapChange?: (snap: SheetSnap) => void;
  /** Title displayed in drag header */
  title?: string;
  /** Keep mounted as a persistent peek drawer above mobile bottom nav */
  persistent?: boolean;
  /** Bottom clearance offset in px (e.g. mobile bottom nav height) */
  bottomOffset?: number;
  children: React.ReactNode;
}

const SNAP_FRACTIONS: Record<SheetSnap, number> = {
  peek: 0.24,
  half: 0.56,
  full: 0.86,
};

/**
 * Interruptible 3-snap-point draggable Bottom Sheet (peek / half / full).
 * Uses Framer Motion useMotionValue + spring physics so dragging mid-animation
 * seamlessly takes over from the current position without locking input.
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  initialSnap = 'peek',
  onSnapChange,
  title,
  persistent = false,
  bottomOffset = 64,
  children,
}) => {
  const [snap, setSnap] = useState<SheetSnap>(initialSnap);
  const [vh, setVh] = useState<number>(
    typeof window !== 'undefined' ? window.innerHeight : 760
  );
  const height = useMotionValue(vh * SNAP_FRACTIONS[initialSnap]);

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const snapTo = (next: SheetSnap) => {
    setSnap(next);
    onSnapChange?.(next);
    const maxAllowed = Math.max(240, vh - bottomOffset - 16);
    const target = Math.min(maxAllowed, Math.round(vh * SNAP_FRACTIONS[next]));
    animate(height, target, {
      type: 'spring',
      stiffness: 380,
      damping: 34,
      mass: 0.85,
    });
  };

  useEffect(() => {
    if (open) {
      snapTo(initialSnap);
    }
  }, [open, vh]);

  useEffect(() => {
    if (!open || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const projected = height.get() - info.offset.y * 0.1 - info.velocity.y * 0.22;
    const peekPx = vh * SNAP_FRACTIONS.peek;
    const halfPx = vh * SNAP_FRACTIONS.half;
    const fullPx = vh * SNAP_FRACTIONS.full;

    if (!persistent && onClose && (projected < peekPx * 0.65 || info.velocity.y > 700)) {
      onClose();
      return;
    }

    const dPeek = Math.abs(projected - peekPx);
    const dHalf = Math.abs(projected - halfPx);
    const dFull = Math.abs(projected - fullPx);

    if (dFull <= dHalf && dFull <= dPeek) snapTo('full');
    else if (dHalf <= dPeek) snapTo('half');
    else snapTo('peek');
  };

  const cycleSnap = () => {
    if (snap === 'peek') snapTo('half');
    else if (snap === 'half') snapTo('full');
    else snapTo('peek');
  };

  return (
    <>
      {/* Backdrop scrim for modal bottom sheets (or full expanded persistent sheet) */}
      {(!persistent || snap === 'full') && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (persistent) snapTo('peek');
            else onClose?.();
          }}
          className="fixed inset-0 z-30 bg-black/35 lg:hidden"
          aria-hidden="true"
        />
      )}

      <motion.section
        style={{ height, bottom: bottomOffset }}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 390, damping: 34 }}
        role="region"
        aria-label={title || 'Details bottom sheet'}
        className="fixed right-0 left-0 z-30 flex flex-col overflow-hidden rounded-t-2xl border-t border-x border-[#EAEAEA] bg-white shadow-[0_-8px_28px_rgba(0,0,0,0.12)] lg:hidden dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
      >
        {/* Drag Handle Header */}
        <motion.div
          onPan={(_, info) => {
            const minH = persistent ? vh * 0.16 : 90;
            const maxH = vh - bottomOffset - 16;
            const next = Math.max(minH, Math.min(maxH, height.get() - info.delta.y));
            height.set(next);
          }}
          onPanEnd={handleDragEnd}
          className="flex shrink-0 cursor-grab select-none flex-col items-center border-b border-[#EAEAEA] bg-white px-4 pt-2.5 pb-2.5 active:cursor-grabbing touch-none dark:border-[#2E2E2E] dark:bg-[#1D1D1D]"
        >
          <span className="h-1.5 w-11 rounded-full bg-[#D8D8D8] dark:bg-[#444444]" />
          <div className="mt-2 flex w-full items-center justify-between gap-2">
            <button
              type="button"
              onClick={cycleSnap}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#292929] dark:text-[#F2F2F2]"
            >
              <span>{title}</span>
              {snap === 'full' ? (
                <ChevronDown className="h-4 w-4 text-[#F07818]" />
              ) : (
                <ChevronUp className="h-4 w-4 text-[#F07818]" />
              )}
            </button>

            <div className="flex items-center gap-1">
              {(['peek', 'half', 'full'] as SheetSnap[]).map((s, idx) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => snapTo(s)}
                  aria-label={`Snap ${s}`}
                  className={`h-2 rounded-full transition-all ${
                    snap === s
                      ? 'w-5 bg-[#F07818]'
                      : 'w-2 bg-[#D8D8D8] dark:bg-[#444444]'
                  }`}
                  title={`Snap ${idx + 1}`}
                />
              ))}
              {!persistent && onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="ml-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#777777] hover:bg-[#F7F7F7] hover:text-[#292929] dark:hover:bg-[#242424]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {children}
        </div>
      </motion.section>
    </>
  );
};
