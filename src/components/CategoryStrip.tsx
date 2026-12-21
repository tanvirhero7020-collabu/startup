import React, {useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {CATEGORIES} from '../data/catalog';
import {CategoryId} from '../types/store';
import {ProductVisual} from './ProductVisual';

interface CategoryStripProps {
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const posRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const pauseAuto = () => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    pausedRef.current = true;
    setIsPaused(true);
  };

  const scheduleResume = (delayMs = 1200) => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      if (scrollRef.current) {
        posRef.current = scrollRef.current.scrollLeft;
      }
      pausedRef.current = false;
      setIsPaused(false);
    }, delayMs);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;

      if (!pausedRef.current && el) {
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0) {
          posRef.current += (dt / 1000) * 42;
          if (posRef.current >= halfWidth) {
            posRef.current -= halfWidth;
          }
          el.scrollLeft = posRef.current;
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const nudgeScroll = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    pauseAuto();
    const halfWidth = el.scrollWidth / 2;
    let next = el.scrollLeft + direction * 240;
    if (halfWidth > 0) {
      if (next < 0) next += halfWidth;
      if (next >= halfWidth) next -= halfWidth;
    }
    el.scrollTo({left: next, behavior: 'smooth'});
    posRef.current = next;
    scheduleResume(2000);
  };

  const loopCategories = [...CATEGORIES, ...CATEGORIES];

  return (
    <section className="max-w-[1280px] mx-auto px-3 sm:px-6 pb-7 sm:pb-8">
      <div className="flex items-center justify-between gap-4 mb-4 sm:mb-5">
        <h2 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
          Product Categories
        </h2>

        <div className="flex items-center gap-2 shrink-0">
          {selectedCategory !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-xs sm:text-sm font-semibold text-[#D90479] hover:underline whitespace-nowrap shrink-0 cursor-pointer mr-1"
            >
              View All Categories
            </button>
          )}
          <button
            type="button"
            onClick={() => nudgeScroll(-1)}
            aria-label="Scroll categories left"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-slate-200 bg-white hover:border-[#D90479] text-slate-600 hover:text-[#D90479] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => nudgeScroll(1)}
            aria-label="Scroll categories right"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-slate-200 bg-white hover:border-[#D90479] text-slate-600 hover:text-[#D90479] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        className="relative"
        onMouseEnter={pauseAuto}
        onMouseLeave={() => scheduleResume(300)}
        data-paused={isPaused ? 'true' : 'false'}
      >
        {/* Subtle edge fade gradients */}
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-slate-50/90 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-slate-50/90 to-transparent z-10"
        />

        <div
          ref={scrollRef}
          onTouchStart={pauseAuto}
          onTouchEnd={() => scheduleResume(1800)}
          onScroll={() => {
            if (pausedRef.current && scrollRef.current) {
              posRef.current = scrollRef.current.scrollLeft;
            }
          }}
          className="flex flex-nowrap items-start gap-3 sm:gap-5 overflow-x-auto no-scrollbar py-1 select-none"
        >
          {loopCategories.map((category, idx) => {
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={`${category.id}-${idx}`}
                type="button"
                onClick={() => onSelectCategory(isActive ? 'all' : category.id)}
                className="group shrink-0 w-[84px] sm:w-[104px] md:w-[116px] flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D90479] rounded-xl p-1"
              >
                <div
                  className={`w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full flex items-center justify-center overflow-hidden bg-white border transition-all duration-150 ${
                    isActive
                      ? 'border-[#D90479] ring-2 ring-[#D90479]/25 shadow-xs'
                      : 'border-pink-100 group-hover:border-[#D90479]/50 group-hover:shadow-xs'
                  }`}
                >
                  <ProductVisual
                    imageSrc={category.imageSrc}
                    visualVariant={category.visualVariant}
                    alt={category.label}
                    compact
                    className={category.imageSrc ? 'p-1.5 object-contain bg-white' : ''}
                  />
                </div>
                <span
                  className={`text-[11px] sm:text-sm font-medium transition-colors truncate w-full ${
                    isActive
                      ? 'text-[#D90479] font-semibold'
                      : 'text-slate-800 group-hover:text-[#D90479]'
                  }`}
                >
                  {category.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
