import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  const [activeId, setActiveId] = useState<string>('grill');
  const panelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const centerPanelOnMobile = (panelId: string) => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1023px)').matches) {
      return;
    }

    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }

    // Wait briefly so the expanding/collapsing flex heights settle before computing center
    scrollTimerRef.current = window.setTimeout(() => {
      const el = panelRefs.current[panelId];
      if (!el) return;

      const navbarHeight = 80;
      const rect = el.getBoundingClientRect();
      const visibleHeight = window.innerHeight - navbarHeight;
      const desiredTop = navbarHeight + Math.max(0, (visibleHeight - rect.height) / 2);
      const targetY = Math.max(0, window.scrollY + rect.top - desiredTop);

      window.scrollTo({
        top: targetY,
        behavior: 'smooth',
      });
    }, 220);
  };

  const handleDoorSelect = (panelId: string, shouldCenterOnMobile: boolean) => {
    setActiveId(panelId);
    if (shouldCenterOnMobile) {
      centerPanelOnMobile(panelId);
    }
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
      dir="rtl"
      className="relative pt-20 bg-[#19110E] text-[#FBF7F1]"
      aria-label="הדרומית — חוויית האירוח"
    >
      <div className="min-h-[calc(100dvh-5rem)] lg:h-[calc(100dvh-5rem)] lg:min-h-[620px] flex flex-col lg:flex-row overflow-hidden">
        {DOOR_PANELS.map((panel, index) => {
          const isActive = panel.id === activeId;
          return (
            <div
              key={panel.id}
              ref={(el) => {
                panelRefs.current[panel.id] = el;
              }}
              role="button"
              tabIndex={0}
              aria-expanded={isActive}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') {
                  handleDoorSelect(panel.id, false);
                }
              }}
              onClick={() => handleDoorSelect(panel.id, true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleDoorSelect(panel.id, true);
                }
              }}
              className={`relative cursor-pointer overflow-hidden border-b lg:border-b-0 lg:border-l last:border-0 border-[#DFC4A2]/18 transition-[flex] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand ${
                isActive ? 'flex-[4] min-h-[380px] lg:min-h-0' : 'flex-[0.95] min-h-[82px] lg:min-h-0'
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

              <div className="relative z-10 h-full p-6 sm:p-9 lg:p-11 flex flex-col justify-between">
                {/* Top indicator */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold transition-colors ${
                      isActive ? 'text-white' : 'text-[#DFC4A2]/85'
                    }`}
                  >
                    {panel.title}
                  </span>
                  {isActive && (
                    <span className="hidden sm:inline text-xs text-[#DFC4A2]">
                      {panel.eyebrow}
                    </span>
                  )}
                </div>

                {!isActive ? (
                  <div className="flex lg:flex-col items-baseline lg:items-start justify-between gap-2 pt-2 lg:pt-0">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {panel.title}
                    </h2>
                    <span className="text-xs text-[#DFC4A2]/75">{panel.shortNote}</span>
                  </div>
                ) : (
                  <motion.div
                    key={panel.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-xl mt-6 lg:mt-0 p-5 sm:p-7 rounded-2xl bg-[#140C09]/65 backdrop-blur-[4px] border border-[#DFC4A2]/15 shadow-[0_16px_48px_rgba(0,0,0,0.55)]"
                  >
                    <p className="sm:hidden text-xs text-[#DFC4A2] mb-2">{panel.eyebrow}</p>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.1] text-white mb-4 [text-shadow:0_2px_14px_rgba(0,0,0,0.6)]">
                      {panel.headline}
                    </h1>
                    <p className="text-sm sm:text-base lg:text-lg text-[#FBF7F1]/95 leading-relaxed mb-5 [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]">
                      {panel.description}
                    </p>
                    <p className="text-xs sm:text-sm text-[#DFC4A2] border-r-2 border-brand pr-3 mb-7">
                      {panel.meta}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={panel.ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCtaClick(panel);
                        }}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-brand hover:bg-brand-dark text-white font-bold text-sm sm:text-base transition-colors shadow-lg shadow-black/30"
                      >
                        {panel.ctaLabel}
                        <ArrowUpLeft className="w-4 h-4" />
                      </a>
                      <Link
                        to={panel.secondaryTo}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-black/25 border border-[#FBF7F1]/40 text-white text-sm sm:text-base font-medium hover:bg-white/15 transition-colors"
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
