import { getLocalizedSiteData } from '../data/siteContentEn';
import { useLanguage } from '../context/LanguageContext';
import { FadeLift, MaskReveal } from './MotionPrimitives';

interface TestimonialsBandProps {
  title?: string;
  description?: string;
  id?: string;
}

export function TestimonialsBand({ title, description, id }: TestimonialsBandProps) {
  const { lang, pick } = useLanguage();
  const { sharedTestimonials } = getLocalizedSiteData(lang);

  const resolvedTitle = title ?? pick('Témoignages clients', 'Client Testimonials');
  const resolvedDescription =
    description ??
    pick(
      'Des professionnels qualifiés qui ont structuré leur positionnement pour décrocher des postes à haute valeur au Canada.',
      'Skilled professionals who structured their positioning to land high-value roles across Canada.',
    );

  return (
    <section id={id} className="py-10 lg:py-12 bg-[#F2F3F5] border-t border-[#E2E5E9]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-7">
          <div className="max-w-xl space-y-1.5">
            <MaskReveal>
              <h2 className="font-display text-xl lg:text-2xl font-semibold tracking-tight text-[#0D171A]">
                {resolvedTitle}
              </h2>
            </MaskReveal>
            {resolvedDescription && (
              <p className="text-[12.5px] text-[#3F4A50] leading-relaxed">
                {resolvedDescription}
              </p>
            )}
          </div>

          <p className="text-[12px] font-semibold text-[#0D171A] tabular-nums shrink-0">
            {pick('4,9/5 · 350+ professionnels accompagnés', '4.9/5 · 350+ professionals guided')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sharedTestimonials.map((item, idx) => (
            <FadeLift
              key={item.id}
              delay={idx * 0.08}
              className="flex flex-col justify-between p-4 bg-white rounded-xl border border-[#E2E5E9] mercury-subtle-shadow"
            >
              <div className="space-y-3">
                <div className="pb-2.5 border-b border-[#E2E5E9] flex items-baseline justify-between gap-3">
                  <span className="text-base font-bold text-[#0F766E] tabular-nums">
                    {item.compensation}
                  </span>
                  <span className="text-[11px] font-medium text-[#5C676E] text-right">
                    {item.location}
                  </span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#3F4A50]">
                  « {item.quote} »
                </p>
              </div>

              <div className="pt-3 mt-4 border-t border-[#E2E5E9]">
                <p className="font-semibold text-[#0D171A] text-[12.5px]">{item.name}</p>
                <p className="text-[11px] text-[#5C676E] mt-0.5">
                  {item.role} · {item.context}
                </p>
              </div>
            </FadeLift>
          ))}
        </div>
      </div>
    </section>
  );
}
