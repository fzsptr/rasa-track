import { Menu, ChevronDown } from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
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
      </div>

      <div className="flex items-center gap-5">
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
