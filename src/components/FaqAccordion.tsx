import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EDITORIAL_EASE } from './MotionPrimitives';
import type { FaqItem } from '../data/siteContent';

interface FaqAccordionProps {
  items: FaqItem[];
  idPrefix: string;
}

export function FaqAccordion({ items, idPrefix }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#E2E5E9] border-t border-b border-[#E2E5E9]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${idPrefix}-panel-${idx}`;
        const buttonId = `${idPrefix}-btn-${idx}`;

        return (
          <div key={item.question}>
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full py-3.5 flex items-start justify-between gap-4 text-left group min-h-[42px] cursor-pointer"
              >
                <span className="text-[13px] sm:text-[14px] font-semibold text-[#0D171A] group-hover:text-[#1D4ED8] transition-colors">
                  {item.question}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`w-4 h-4 text-[#5C676E] shrink-0 mt-0.5 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                  }`}
                />
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                  className="pb-4 pr-6 text-[12.5px] leading-relaxed text-[#3F4A50] max-w-2xl"
                >
                  {item.answer}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
