import React from 'react';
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
  return (
    <section className="max-w-[1280px] mx-auto px-3 sm:px-6 pb-7 sm:pb-8">
      <div className="flex items-center justify-between gap-4 mb-4 sm:mb-5">
        <h2 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
          Product Categories
        </h2>
        {selectedCategory !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="text-xs sm:text-sm font-semibold text-[#D90479] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View All Categories
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2.5 sm:gap-4">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(isActive ? 'all' : category.id)}
              className="group flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D90479] rounded-xl p-1 sm:p-2 min-w-0"
            >
              <div
                className={`w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full flex items-center justify-center overflow-hidden bg-white border transition-all duration-150 ${
                  isActive
                    ? 'border-[#D90479] ring-2 ring-[#D90479]/25 shadow-xs'
                    : 'border-slate-200 group-hover:border-[#D90479]/50 group-hover:shadow-xs'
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
                  isActive ? 'text-[#D90479] font-semibold' : 'text-slate-800 group-hover:text-[#D90479]'
                }`}
              >
                {category.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
