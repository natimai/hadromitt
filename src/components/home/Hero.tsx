import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { ArrowUpLeft } from 'lucide-react';
import {
  TABIT_RESERVATION_URL,
  WHATSAPP_EVENTS,
  WHATSAPP_OUTDOOR_EVENTS,
} from '../../utils/constants';
import { trackReservationClick, gtagEvent } from '../../utils/gtag';

interface DoorPanel {
  id: string;
  title: string;
  shortNote: string;
  eyebrow: string;
  headline: string;
  description: string;
  meta: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  ctaTrack: 'tabit' | 'vip_whatsapp' | 'outdoor_whatsapp';
  secondaryLabel: string;
  secondaryTo: string;
}

const DOOR_PANELS: DoorPanel[] = [
  {
    id: 'grill',
    title: 'על הגחלים',
    shortNote: 'סטייקים ושיפודים',
    eyebrow: 'בשרים כשר חלק · ישפרו סנטר, באר שבע',
    headline: 'נתחים מיושנים שנצלים על פחמים אמיתיים',
    description:
      'אנטריקוט 350 גר׳, צלעות כבש, נתח קצבים ופלטת קרניבורים של קילו שלם — צלייה מדויקת ושפע דרומי.',
    meta: 'א׳–ד׳ 12:00–23:00 · ה׳ עד חצות · מוצ״ש',
    image: '/gallery/BarAharon-3565-2 Large.jpeg',
    ctaLabel: 'הזמנת שולחן אונליין',
    ctaHref: TABIT_RESERVATION_URL,
    ctaTrack: 'tabit',
    secondaryLabel: 'לתפריט הבשרים',
    secondaryTo: '/menu',
  },
  {
    id: 'table',
    title: 'השולחן והטאבון',
    shortNote: '15 סלטים ולאפות',
    eyebrow: 'פתיחת שולחן דרומית · נעשה במקום מדי יום',
    headline: '15 סלטי בית ולאפות לוהטות ישר מהטאבון',
    description:
      'עוד לפני שהבשר מגיע, השולחן מתמלא בצבע, טריות ונדיבות אמיתית — חופשי לסועד לצד כל ארוחה.',
    meta: 'פתיחת שולחן חופשי · 30 ₪ לסועד בהזמנת עיקרית',
    image: '/gallery/BarAharon-3068 Large.jpeg',
    ctaLabel: 'שמרו שולחן למשפחה',
    ctaHref: TABIT_RESERVATION_URL,
    ctaTrack: 'tabit',
    secondaryLabel: 'לכל מנות הפתיחה',
    secondaryTo: '/menu',
  },
  {
    id: 'vip',
    title: 'חדרי VIP',
    shortNote: '30–90 אורחים',
    eyebrow: '3 חדרים פרטיים · הגברה, מסכים ושירות צמוד',
    headline: 'אירועים פרטיים ועסקיים באווירה חמה ומכובדת',
    description:
      'ימי הולדת, בריתות, ערבי חברה וחגיגות משפחתיות עם תפריט שף סגור מראש וליווי אישי מהרגע הראשון.',
    meta: 'שלושה חדרים מעוצבים · התאמה אישית מלאה',
    image: '/gallery/BarAharon-3085 Large.jpeg',
    ctaLabel: 'תיאום חדר VIP בוואטסאפ',
    ctaHref: WHATSAPP_EVENTS,
    ctaTrack: 'vip_whatsapp',
    secondaryLabel: 'לעמוד האירועים',
    secondaryTo: '/events',
  },
  {
    id: 'outdoor',
    title: 'הדרומית בשטח',
    shortNote: 'גריל חי בכל הארץ',
    eyebrow: 'אירועי חוץ וקייטרינג בשרים · כשר חלק',
    headline: 'מביאים את האש והנדיבות שלנו אליכם',
    description:
      'עמדות צלייה גלויות, טאבון נייד וצוות גרילמנים שמרים אירוע בלתי נשכח אצלכם בחצר, בטבע או בחברה.',
    meta: 'הפקות פרטיות ועסקיות · בכל הארץ',
    image: '/HADROMIT_OUT/PHOTO-2025-09-03-12-02-41.jpg',
    ctaLabel: 'הצעת מחיר לאירוע חוץ',
    ctaHref: WHATSAPP_OUTDOOR_EVENTS,
    ctaTrack: 'outdoor_whatsapp',
    secondaryLabel: 'לאירועי החוץ',
    secondaryTo: '/outdoor-events',
  },
];

export function Hero() {
  const [activeId, setActiveId] = useState<string>(DOOR_PANELS[0].id);
  const runwayRef = useRef<HTMLElement | null>(null);
  const lastScrollIdxRef = useRef<number>(0);

  const { scrollYProgress } = useScroll({
    target: runwayRef,
    offset: ['start start', 'end end'],
  });

  // On mobile (<1024px), open doors sequentially as the user scrolls through the sticky runway
  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) {
      return;
    }
    const idx = Math.min(
      DOOR_PANELS.length - 1,
      Math.max(0, Math.floor(progress * DOOR_PANELS.length))
    );
    if (idx !== lastScrollIdxRef.current) {
      lastScrollIdxRef.current = idx;
      setActiveId(DOOR_PANELS[idx].id);
    }
  });

  const handleDoorClick = (panelId: string, index: number) => {
    setActiveId(panelId);
    lastScrollIdxRef.current = index;

    // On mobile, sync scroll position to the tapped door so it stays centered in the sticky stage
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) {
      return;
    }
    const runway = runwayRef.current;
    if (!runway) return;
    const maxScroll = runway.offsetHeight - window.innerHeight;
    if (maxScroll <= 0) return;

    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const targetProgress = (index + 0.15) / DOOR_PANELS.length;
    window.scrollTo({
      top: runwayTop + targetProgress * maxScroll,
      behavior: 'smooth',
    });
  };

  const handleCtaClick = (panel: DoorPanel) => {
    if (panel.ctaTrack === 'tabit') {
      trackReservationClick(`hero_${panel.id}_tabit`);
    } else {
      gtagEvent('whatsapp_click', 'engagement', `hero_${panel.id}`);
    }
  };

  return (
    <header
      ref={runwayRef}
      dir="rtl"
      className="relative h-[250dvh] lg:h-[100dvh] lg:min-h-[680px] bg-[#19110E] text-[#FBF7F1]"
      aria-label="הדרומית — חוויית האירוח"
    >
      <div className="sticky top-0 h-[100dvh] lg:static lg:h-full pt-20 flex flex-col lg:flex-row overflow-hidden">
        {DOOR_PANELS.map((panel, index) => {
          const isActive = panel.id === activeId;
          return (
            <div
              key={panel.id}
              role="button"
              tabIndex={0}
              aria-expanded={isActive}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') {
                  setActiveId(panel.id);
                }
              }}
              onClick={() => handleDoorClick(panel.id, index)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleDoorClick(panel.id, index);
                }
              }}
              className={`relative cursor-pointer overflow-hidden border-b lg:border-b-0 lg:border-l last:border-0 border-[#DFC4A2]/18 transition-[flex] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand ${
                isActive ? 'flex-[4.5] lg:flex-[4]' : 'flex-[0.85] lg:flex-[0.95]'
              }`}
            >
              <img
                src={panel.image}
                alt={`הדרומית — ${panel.title}`}
                // React 18 only forwards the lowercase attribute; the types only know camelCase
                {...(index === 0 ? { fetchpriority: 'high' } : {})}
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isActive ? 'scale-100 brightness-[0.82]' : 'scale-110 brightness-[0.42]'
                }`}
              />
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isActive
                    ? 'bg-gradient-to-t from-[#120B09]/98 via-[#160E0B]/70 to-[#160E0B]/45'
                    : 'bg-[#120B09]/68 hover:bg-[#120B09]/50'
                }`}
              />
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-l from-[#120B09]/75 via-[#120B09]/30 to-transparent pointer-events-none" />
              )}

              {/* Active bottom crimson rule */}
              <div
                className={`absolute bottom-0 inset-x-0 h-1 bg-brand transition-opacity duration-500 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />

              <div className="relative z-10 h-full px-5 py-4 sm:p-9 lg:p-11 flex flex-col justify-between">
                {/* Top indicator */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs sm:text-sm font-bold transition-colors ${
                      isActive ? 'text-white' : 'text-[#DFC4A2]/90'
                    }`}
                  >
                    {panel.title}
                  </span>
                  {isActive ? (
                    <span className="hidden sm:inline text-xs text-[#DFC4A2]">
                      {panel.eyebrow}
                    </span>
                  ) : (
                    <span className="lg:hidden text-[11px] text-[#DFC4A2]/75">
                      {panel.shortNote}
                    </span>
                  )}
                </div>

                {!isActive ? (
                  <div className="hidden lg:flex flex-col items-start gap-1">
                    <h2 className="font-display text-2xl font-bold text-white">
                      {panel.title}
                    </h2>
                    <span className="text-xs text-[#DFC4A2]/75">{panel.shortNote}</span>
                  </div>
                ) : (
                  <motion.div
                    key={panel.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-xl my-auto lg:my-0 p-4 sm:p-7 rounded-2xl bg-[#140C09]/68 backdrop-blur-[4px] border border-[#DFC4A2]/15 shadow-[0_16px_48px_rgba(0,0,0,0.55)]"
                  >
                    <p className="sm:hidden text-[11px] text-[#DFC4A2] mb-1.5">{panel.eyebrow}</p>
                    <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold leading-[1.12] text-white mb-2.5 sm:mb-4 [text-shadow:0_2px_14px_rgba(0,0,0,0.6)]">
                      {panel.headline}
                    </h1>
                    <p className="text-xs sm:text-base lg:text-lg text-[#FBF7F1]/95 leading-relaxed mb-3.5 sm:mb-5 [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]">
                      {panel.description}
                    </p>
                    <p className="text-[11px] sm:text-sm text-[#DFC4A2] border-r-2 border-brand pr-3 mb-4 sm:mb-7">
                      {panel.meta}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <a
                        href={panel.ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCtaClick(panel);
                        }}
                        className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3.5 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold text-xs sm:text-base transition-colors shadow-lg shadow-black/30"
                      >
                        {panel.ctaLabel}
                        <ArrowUpLeft className="w-4 h-4" />
                      </a>
                      <Link
                        to={panel.secondaryTo}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-lg bg-black/25 border border-[#FBF7F1]/40 text-white text-xs sm:text-base font-medium hover:bg-white/15 transition-colors"
                      >
                        {panel.secondaryLabel}
                      </Link>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </header>
  );
}
