import React, { useState, useMemo } from 'react';
import { RentalItem, ItemCategory } from '../types';

interface HomePageProps {
  items: RentalItem[];
  onSelectItem: (item: RentalItem) => void;
  onNavigate: (screen: string) => void;
}

const CATEGORIES: ItemCategory[] = [
  'All',
  'Electronics',
  'Formal Wear',
  'Calculators & Lab Gear',
  'Appliances',
  'Books',
  'Other',
];

const STANDARD_CATEGORIES = [
  'Electronics',
  'Formal Wear',
  'Calculators & Lab Gear',
  'Appliances',
  'Books',
];

export const HomePage: React.FC<HomePageProps> = ({
  items,
  onSelectItem,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ItemCategory>('All');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const isOtherItem = item.category === 'Other' || !STANDARD_CATEGORIES.includes(item.category);
      const matchesCategory =
        activeCategory === 'All' ||
        (activeCategory === 'Other' ? isOtherItem : item.category === activeCategory);
      const query = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.lenderName.toLowerCase().includes(query) ||
        item.lenderHostel.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.customCategory && item.customCategory.toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });
  }, [items, activeCategory, searchQuery]);

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto px-space-md pt-20 pb-28 min-h-screen">
      <div className="flex flex-col w-full gap-space-md">
        {/* Search Bar */}
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-space-md top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none text-[20px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search DSLR, blazer, calculator, cycle..."
            className="w-full h-12 pl-11 pr-10 rounded-xl bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 font-body-md text-body-md shadow-sm focus:outline-none focus:shadow-md transition-shadow"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-space-sm top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-space-sm overflow-x-auto pb-1 -mx-space-md px-space-md no-scrollbar">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`category-pill shrink-0 px-space-md py-2 rounded-full font-label-md text-label-md shadow-sm transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Featured Campus Shops Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-primary-container p-space-md text-on-primary shadow-md">
          <div className="relative z-10 flex items-center justify-between gap-space-sm">
            <div className="flex flex-col gap-space-xs min-w-0">
              <div className="inline-flex items-center gap-1 bg-on-primary/15 backdrop-blur-sm px-space-sm py-0.5 rounded-full w-fit">
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  storefront
                </span>
                <span className="font-label-sm text-label-sm">Featured Campus Shops</span>
              </div>
              <h2 className="font-headline-sm text-headline-sm text-on-primary truncate">
                Campus Tech Hub
              </h2>
              <p className="font-body-md text-body-md text-on-primary/90 truncate">
                10% off with Student Pass • Near Main Gate
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-on-primary/15 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[26px] text-on-primary">
                local_offer
              </span>
            </div>
          </div>
          <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-on-primary/10 pointer-events-none"></div>
        </div>

        {/* Fresh on Campus Header */}
        <div className="flex items-center justify-between">
          <span className="font-headline-sm text-headline-sm text-on-surface">Fresh on Campus</span>
          <span className="font-label-md text-label-md text-on-surface-variant">
            {filteredItems.length === 1 ? '1 item' : `${filteredItems.length} items`}
          </span>
        </div>

        {/* Items Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-space-md">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="rental-card flex flex-col w-full rounded-2xl bg-surface-container-lowest shadow-sm hover:shadow-md overflow-hidden cursor-pointer transition-all duration-200 active:scale-[0.98] border border-surface-container-high/40"
              >
                <div className="relative w-full aspect-[4/3] bg-surface-container-low overflow-hidden">
                  <img
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {item.isAvailable ? (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-xs font-semibold shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                      Available
                    </span>
                  ) : (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-xs font-semibold shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-error"></span>
                      Rented
                    </span>
                  )}
                </div>

                <div className="flex flex-col flex-1 justify-between p-3 gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="font-label-sm text-[10px] text-primary bg-primary-fixed/40 px-2 py-0.5 rounded-full font-semibold w-fit truncate max-w-full">
                      {item.category}
                    </span>
                    <h3 className="font-label-lg text-label-lg text-on-surface line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="font-label-sm text-label-sm text-on-surface-variant truncate">
                      {item.lenderName} • {item.lenderHostel}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 pt-1 border-t border-surface-container-low">
                    <div className="flex items-baseline gap-0.5">
                      <span className="font-price-md text-price-md text-primary font-bold">
                        ₹{item.dailyPrice}
                      </span>
                      <span className="font-label-sm text-label-sm text-on-surface-variant">/day</span>
                    </div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-[11px] w-fit">
                      ₹{item.depositPrice.toLocaleString('en-IN')} Deposit
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex flex-col items-center justify-center text-center py-space-xl px-space-md rounded-2xl bg-surface-container-lowest shadow-sm gap-space-sm border border-surface-container-high/40">
            <div className="w-14 h-14 rounded-full bg-surface-container-low flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[28px]">inventory_2</span>
            </div>
            <h3 className="font-headline-sm text-headline-sm text-on-surface">No campus gear found</h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
              Try another keyword or switch categories to see what’s available nearby.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="mt-space-xs px-space-lg py-2.5 rounded-xl bg-primary text-on-primary font-label-lg text-label-lg shadow-sm active:scale-95 transition-transform"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
