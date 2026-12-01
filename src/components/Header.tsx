import { Menu, ChevronDown, ClipboardList } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onToggleSidebar: () => void;
}

export default function Header({ savedCount, onToggleSidebar }: HeaderProps) {
  return (
    <header className="h-14 bg-white border-b border-[#EAECEF] px-5 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-1.5 -ml-1.5 rounded-md text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors cursor-pointer"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5 text-[13px] font-medium text-[#4DB82C]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#4DB82C]" />
          <span>Online</span>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="relative text-gray-500">
          <ClipboardList className="w-5 h-5" />
          {savedCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {savedCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-[#4DB82C] text-white flex items-center justify-center text-sm font-semibold">
            W
          </div>
          <div className="hidden sm:block leading-tight text-left">
            <p className="text-[13px] font-semibold text-gray-800">Warung Nasi Padang X</p>
            <p className="text-[11px] text-gray-400">Kasir</p>
          </div>
          <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
        </div>
      </div>
    </header>
  );
}
