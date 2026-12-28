import { Film, Layers, SlidersHorizontal } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export type AppTab = 'catalog' | 'profile' | 'rolls';

interface BottomNavProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
  activeRollsCount: number;
}

export function BottomNav({ activeTab, onChange, activeRollsCount }: BottomNavProps) {
  const { t } = useAppState();

  const items: Array<{ id: AppTab; label: string; icon: typeof Layers; badge?: number }> = [
    { id: 'catalog', label: t.nav.catalog, icon: Layers },
    { id: 'profile', label: t.nav.profile, icon: SlidersHorizontal },
    { id: 'rolls', label: t.nav.rolls, icon: Film, badge: activeRollsCount || undefined },
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 bg-[#000000]/95 backdrop-blur-md border-t border-[#1C1C1E] pb-safe"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-3 h-[60px]">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors ${
                active ? 'text-[#F5F5F7]' : 'text-[#6E6E73] hover:text-[#A1A1A6]'
              }`}
            >
              <span className="relative flex items-center justify-center">
                <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 1.75 : 1.5} />
                {item.badge ? (
                  <span className="absolute -top-1 -right-2.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#F5F5F7] text-[#000000] text-[9px] font-semibold font-mono-tech flex items-center justify-center leading-none">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              <span className="text-[11px] font-medium tracking-[-0.01em]">{item.label}</span>
              {active ? (
                <span className="absolute top-0 inset-x-6 h-[1px] bg-[#F5F5F7]" aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
