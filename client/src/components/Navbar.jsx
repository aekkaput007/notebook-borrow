import React from 'react';
import { Laptop, BarChart3, Database, History, Camera, Printer, Lock, LogOut } from 'lucide-react';

export default function Navbar({
  currentTab,
  setCurrentTab,
  adminUser,
  onOpenLogin,
  onLogout,
  onOpenScanner,
  onOpenStickerPrint
}) {
  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div
            onClick={() => setCurrentTab('home')}
            className="flex items-center space-x-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-blue-600 flex items-center justify-center text-white shadow-md shadow-indigo-200/70 group-hover:scale-105 group-hover:shadow-indigo-300 transition-all duration-200">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-1.5 tracking-tight">
                <span>Notebook Manager</span>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded-md border border-indigo-200/60 font-mono">
                  01-99
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">ระบบยืม-คืน โน้ตบุ๊กสำนักงาน</p>
            </div>
          </div>

          {/* Navigation Tabs (Desktop) */}
          <nav className="hidden md:flex items-center p-1 bg-slate-100/80 rounded-2xl border border-slate-200/60 space-x-1">
            <button
              onClick={() => setCurrentTab('home')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                currentTab === 'home'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Laptop className="w-4 h-4" />
              <span>หน้าหลัก / ยืม-คืน</span>
            </button>

            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                currentTab === 'dashboard'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>สถิติ & แดชบอร์ด</span>
            </button>

            <button
              onClick={() => setCurrentTab('notebooks')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                currentTab === 'notebooks'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>จัดการเครื่อง</span>
            </button>

            <button
              onClick={() => setCurrentTab('history')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                currentTab === 'history'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <History className="w-4 h-4" />
              <span>ประวัติ & รายงาน</span>
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center space-x-2">
            {/* Mobile Scan Camera Button */}
            <button
              onClick={onOpenScanner}
              className="px-3.5 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-200 transition-all flex items-center gap-1.5 hover:shadow-md cursor-pointer"
              title="เปิดกล้องสแกนบาร์โค้ด / QR Code"
            >
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline">สแกนบาร์โค้ด</span>
              <span className="sm:hidden">สแกน</span>
            </button>

            {/* Print Sticker Button */}
            <button
              onClick={onOpenStickerPrint}
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs sm:text-sm font-medium transition cursor-pointer shadow-2xs"
              title="พิมพ์ป้ายสติกเกอร์สำหรับติดเครื่อง 01-99"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>พิมพ์สติกเกอร์</span>
            </button>

            {/* Admin Auth Status / Button */}
            {adminUser ? (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-xl">
                  <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                    {adminUser.full_name?.charAt(0) || 'A'}
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold text-slate-800 block leading-tight">{adminUser.full_name}</span>
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Admin
                    </span>
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                  title="ออกจากระบบ Admin"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="px-3 py-2 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-700 hover:text-indigo-600 rounded-xl text-xs sm:text-sm font-medium transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Admin Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="md:hidden flex items-center py-2.5 border-t border-slate-100 text-xs overflow-x-auto gap-1.5 no-scrollbar">
          <button
            onClick={() => setCurrentTab('home')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              currentTab === 'home' ? 'bg-indigo-600 text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            หน้าหลัก
          </button>
          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              currentTab === 'dashboard' ? 'bg-indigo-600 text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            สถิติ
          </button>
          <button
            onClick={() => setCurrentTab('notebooks')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              currentTab === 'notebooks' ? 'bg-indigo-600 text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            จัดการเครื่อง
          </button>
          <button
            onClick={() => setCurrentTab('history')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-all ${
              currentTab === 'history' ? 'bg-indigo-600 text-white font-semibold shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            ประวัติ
          </button>
          <button
            onClick={onOpenStickerPrint}
            className="px-3 py-1.5 rounded-lg whitespace-nowrap text-slate-600 border border-slate-200 hover:bg-slate-50"
          >
            พิมพ์สติกเกอร์
          </button>
        </div>
      </div>
    </header>
  );
}

