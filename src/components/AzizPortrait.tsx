import { useState } from 'react';
import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';
import { EDITORIAL_EASE } from './MotionPrimitives';

export const AZIZ_PORTRAIT_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-07_at_16.04.46_d44ce65b.jpeg';

interface AzizEditorialPortraitProps {
  subtitle?: string;
  caption?: string;
  surface?: 'dark' | 'light';
  aspectClass?: string;
  className?: string;
}

export function AzizEditorialPortrait({
  subtitle = 'Executive Career Strategist',
  caption = 'Salesforce · Oracle · Nielsen · Zoho',
  surface = 'light',
  aspectClass = 'aspect-[4/5]',
  className = '',
}: AzizEditorialPortraitProps) {
  const { pick } = useLanguage();
  const [failed, setFailed] = useState(false);

  return (
    <figure
      className={`group relative overflow-hidden rounded-xl ${aspectClass} w-full mercury-shadow ${
        surface === 'dark'
          ? 'bg-[#0D171A] border border-white/15'
          : 'bg-[#F2F3F5] border border-[#E2E5E9]'
      } ${className}`}
    >
      {failed ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#0D171A] text-white p-4 text-center">
          <span className="font-display text-2xl font-semibold tracking-tight">AC</span>
          <span className="text-[11.5px] text-[#B8C3C8] mt-1">Aziz Chafi</span>
        </div>
      ) : (
        <motion.img
          src={AZIZ_PORTRAIT_URL}
          alt={pick(
            'Portrait professionnel d’Aziz Chafi, Executive Career Strategist',
            'Executive portrait of Aziz Chafi, Career Strategist',
          )}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="w-full h-full object-cover object-top will-change-transform"
        />
      )}

      {/* High-contrast gradient scrim for legible portrait caption */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0D171A]/95 via-[#0D171A]/55 to-transparent"
      />

      <figcaption className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-white space-y-0.5">
        <p className="font-display text-base font-semibold leading-tight text-white">
          Aziz Chafi
        </p>
        <p className="text-[11.5px] font-medium text-[#93C5FD]">{subtitle}</p>
        {caption && <p className="text-[11px] text-white/85">{caption}</p>}
      </figcaption>
    </figure>
  );
}

interface AzizAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  surface?: 'dark' | 'light';
}

export function AzizAvatar({ size = 'md', surface = 'light' }: AzizAvatarProps) {
  const [failed, setFailed] = useState(false);

  const sizeClass = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-13 h-13',
  }[size];

  const borderClass =
    surface === 'dark' ? 'border border-white/20' : 'border border-[#E2E5E9]';

  return (
    <div
      className={`relative overflow-hidden rounded-full shrink-0 ${sizeClass} ${borderClass} bg-[#0D171A]`}
    >
      {failed ? (
        <div className="w-full h-full flex items-center justify-center font-display text-sm font-semibold text-white">
          AC
        </div>
      ) : (
        <img
          src={AZIZ_PORTRAIT_URL}
          alt="Aziz Chafi"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      )}
    </div>
  );
}
