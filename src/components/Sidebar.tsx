import {
  ShoppingBag,
  History,
  BarChart3,
  Tags,
  X,
} from 'lucide-react';

export type NavSection = 'kasir' | 'riwayat' | 'dashboard' | 'menu-hpp';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: typeof ShoppingBag;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'kasir', label: 'Kasir', icon: ShoppingBag },
  { id: 'riwayat', label: 'Riwayat Penjualan', icon: History },
  { id: 'dashboard', label: 'Dashboard Analitik', icon: BarChart3 },
  { id: 'menu-hpp', label: 'Menu & HPP', icon: Tags },
];

export default function Sidebar({
  activeNav,
  onSelectNav,
  isOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (id: NavSection) => {
    onSelectNav(id);
    if (window.innerWidth < 1024) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 lg:static bg-white border-r border-[#EAECEF] flex flex-col shrink-0 transition-all duration-200 overflow-hidden ${
          isOpen
            ? 'w-56 translate-x-0 shadow-xl lg:shadow-none'
            : 'w-56 -translate-x-full lg:translate-x-0 lg:w-16'
        }`}
      >
        {/* Brand */}
        <div className="h-14 px-5 flex items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[#4DB82C] text-white flex items-center justify-center font-extrabold text-sm shrink-0">
              R
            </div>
            <span
              className={`font-bold text-xl tracking-tight text-gray-800 whitespace-nowrap ${
                isOpen ? 'block' : 'lg:hidden'
              }`}
            >
              rasatrack
            </span>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1 text-gray-400 hover:text-gray-700 lg:hidden cursor-pointer"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={!isOpen ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EDF7EA] text-[#2F8E1A] font-semibold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                } ${!isOpen ? 'lg:justify-center lg:px-0' : ''}`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                    isActive ? 'bg-[#4DB82C] text-white' : 'text-gray-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className={`truncate ${isOpen ? 'block' : 'lg:hidden'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
