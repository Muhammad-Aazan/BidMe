import React from 'react';

const defaultCategories = [
  { id: 'all', name: 'All auctions', slug: '' },
  { id: 'saas', name: 'Software & SaaS', slug: 'saas-applications' },
  { id: 'apps', name: 'Websites & apps', slug: 'web-applications' },
  { id: 'ai', name: 'AI tools', slug: 'ai-tools-agents' },
  { id: 'domains', name: 'Domains & Assets', slug: 'domains' },
  { id: 'mobile', name: 'Mobile apps', slug: 'mobile-applications' },
  { id: 'desktop', name: 'Desktop software', slug: 'desktop-applications' },
  { id: 'extensions', name: 'Browser extensions', slug: 'browser-extensions' },
  { id: 'scripts', name: 'Scripts & bots', slug: 'scripts-automation' },
  { id: 'businesses', name: 'Businesses', slug: 'complete-software-businesses' },
];

export default function CategoryFilterChips({ selectedCategory, onSelect, categories = [] }) {
  // Merge dynamic backend categories if provided
  const list = categories.length > 0 
    ? [{ id: 'all', name: 'All auctions', slug: '' }, ...categories]
    : defaultCategories;

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2">
      <div className="flex items-center gap-2.5 min-w-max">
        {list.map((cat) => {
          const isSelected = (!selectedCategory && !cat.slug) || selectedCategory === cat.slug;
          return (
            <button
              key={cat.id || cat.slug || cat.name}
              onClick={() => onSelect(cat.slug)}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap ${
                isSelected
                  ? 'bg-primary text-white shadow-sm shadow-primary/20'
                  : 'bg-btn-secondary text-body-secondary hover:text-white hover:bg-raised border border-border/50'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
