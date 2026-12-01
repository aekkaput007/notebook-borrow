import React, { useState } from 'react';
import { Laptop, Camera, ArrowDownLeft, ArrowUpRight, Search, LayoutGrid, List, X } from 'lucide-react';

export default function HomePage({
  notebooks = [],
  onOpenBorrow,
  onOpenReturn,
  onOpenScanner
}) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

  // Filter notebooks
  const filteredNotebooks = notebooks.filter(nb => {
    const matchesStatus = filterStatus === 'all' || nb.status === filterStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || 
      nb.device_number.toLowerCase().includes(q) || 
      nb.serial_number.toLowerCase().includes(q) ||
      nb.brand_model.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const availableCount = notebooks.filter(n => n.status === 'available').length;
  const borrowedCount = notebooks.filter(n => n.status === 'borrowed').length;
  const maintenanceCount = notebooks.filter(n => n.status === 'maintenance').length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Welcome & Summary Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              ระบบพร้อมให้บริการ (จำนวนโน้ตบุ๊ก {notebooks.length} เครื่อง)
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              ระบบยืม - คืน คอมพิวเตอร์โน้ตบุ๊กสำนักงาน
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              บันทึกการยืมเครื่องพร้อมแนบภาพใบขออนุมัติ • สแกนบาร์โค้ดหรือ QR Code ผ่านกล้องมือถือ • ตรวจสอบสถิติและประวัติแบบเรียลไทม์
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-center min-w-[90px]">
              <span className="block text-2xl font-black text-emerald-400">{availableCount}</span>
              <span className="text-[11px] text-slate-300">พร้อมให้ยืม</span>
            </div>
            <div className="px-4 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-center min-w-[90px]">
              <span className="block text-2xl font-black text-amber-400">{borrowedCount}</span>
              <span className="text-[11px] text-slate-300">กำลังถูกยืม</span>
            </div>
            <div className="px-4 py-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-center min-w-[90px]">
              <span className="block text-2xl font-black text-rose-400">{maintenanceCount}</span>
              <span className="text-[11px] text-slate-300">ส่งซ่อม</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Borrow Card */}
        <div
          onClick={() => onOpenBorrow()}
          className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-blue-700 rounded-3xl p-6 text-white shadow-lg shadow-indigo-200/50 hover:shadow-2xl hover:shadow-indigo-300/60 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group overflow-hidden border border-indigo-400/20"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-white/15 rounded-2xl backdrop-blur-md group-hover:scale-110 group-hover:bg-white/25 transition duration-300 shadow-sm">
              <ArrowDownLeft className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-bold bg-white/20 text-white px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
              พร้อมยืม {availableCount} เครื่อง
            </span>
          </div>
          <div className="mt-8">
            <h3 className="text-xl font-black tracking-tight">ยืมโน้ตบุ๊ก</h3>
            <p className="text-indigo-100 text-xs mt-1 leading-relaxed">
              ระบุเลขเครื่อง 01–99 พร้อมถ่ายภาพใบแนบบันทึกข้อความเพื่อทำเรื่องยืม
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-white group-hover:translate-x-1 transition duration-200">
              <span>เปิดแบบฟอร์มยืม</span>
              <span>→</span>
            </div>
          </div>
        </div>

        {/* Return Card */}
        <div
          onClick={() => onOpenReturn()}
          className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-6 text-white shadow-lg shadow-emerald-200/50 hover:shadow-2xl hover:shadow-emerald-300/60 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group overflow-hidden border border-emerald-400/20"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-white/15 rounded-2xl backdrop-blur-md group-hover:scale-110 group-hover:bg-white/25 transition duration-300 shadow-sm">
              <ArrowUpRight className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-bold bg-white/20 text-white px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
              ถูกยืม {borrowedCount} เครื่อง
            </span>
          </div>
          <div className="mt-8">
            <h3 className="text-xl font-black tracking-tight flex items-center gap-1.5">
              <span>รับคืนโน้ตบุ๊ก</span>
              <span className="text-[10px] bg-black/20 text-emerald-100 font-medium px-2 py-0.5 rounded-md">Admin Only</span>
            </h3>
            <p className="text-emerald-100 text-xs mt-1 leading-relaxed">
              เจ้าหน้าที่ Admin ตรวจสภาพเครื่องและกดรับคืนเข้าสู่ระบบคลัง
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-white group-hover:translate-x-1 transition duration-200">
              <span>เข้าสู่หน้าต่างรับคืน</span>
              <span>→</span>
            </div>
          </div>
        </div>

        {/* Mobile Camera Scan Card */}
        <div
          onClick={onOpenScanner}
          className="relative bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 rounded-3xl p-6 text-white shadow-lg shadow-slate-300/40 hover:shadow-2xl hover:shadow-indigo-900/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group overflow-hidden border border-slate-700/50"
        >
          <div className="flex items-center justify-between">
            <div className="p-3 bg-indigo-500/20 rounded-2xl backdrop-blur-md group-hover:scale-110 group-hover:bg-indigo-500/30 transition duration-300 shadow-sm border border-indigo-400/20">
              <Camera className="w-6 h-6 text-indigo-300" />
            </div>
            <span className="text-xs font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 px-3 py-1 rounded-full">
              Mobile Scanner
            </span>
          </div>
          <div className="mt-8">
            <h3 className="text-xl font-black tracking-tight flex items-center gap-2">
              <span>สแกนบาร์โค้ด / QR</span>
            </h3>
            <p className="text-slate-300 text-xs mt-1 leading-relaxed">
              เปิดกล้องมือถือส่องป้ายสติกเกอร์หน้าเครื่องเพื่อยืมหรือคืนอัตโนมัติ
            </p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-indigo-300 group-hover:translate-x-1 transition duration-200">
              <span>เปิดกล้องสแกน</span>
              <span>→</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notebooks Inventory Section */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2.5">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                <Laptop className="w-5 h-5" />
              </div>
              <span>สถานะเครื่องโน้ตบุ๊กทั้งหมด (01–99)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              คลิกที่การ์ดเพื่อยืมหรือรับคืนเครื่อง พร้อมสลับมุมมองระหว่างแบบการ์ดและแบบตาราง
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search Box */}
            <div className="relative flex-1 sm:w-72">
              <input
                type="text"
                placeholder="ค้นหาเลขเครื่อง, Serial, ยี่ห้อ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* View Mode Toggle Button */}
            <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="มุมมองการ์ด (Grid View)"
              >
                <LayoutGrid className="w-4 h-4" />
                <span className="hidden sm:inline">การ์ด</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
                title="มุมมองตาราง (Table View)"
              >
                <List className="w-4 h-4" />
                <span className="hidden sm:inline">ตาราง</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterStatus === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              ทั้งหมด ({notebooks.length})
            </button>
            <button
              onClick={() => setFilterStatus('available')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterStatus === 'available'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60'
              }`}
            >
              พร้อมให้ยืม ({availableCount})
            </button>
            <button
              onClick={() => setFilterStatus('borrowed')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterStatus === 'borrowed'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200/60'
              }`}
            >
              กำลังถูกยืม ({borrowedCount})
            </button>
            <button
              onClick={() => setFilterStatus('maintenance')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterStatus === 'maintenance'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/60'
              }`}
            >
              ส่งซ่อม/ชำรุด ({maintenanceCount})
            </button>
          </div>

          <span className="text-xs text-slate-400 font-mono">
            แสดง {filteredNotebooks.length} จาก {notebooks.length} เครื่อง
          </span>
        </div>

        {/* VIEW 1: Grid of Cards */}
        {viewMode === 'grid' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {filteredNotebooks.map((nb) => {
              const isAvail = nb.status === 'available';
              const isBorrowed = nb.status === 'borrowed';
              const isMaint = nb.status === 'maintenance';

              return (
                <div
                  key={nb.device_number}
                  onClick={() => {
                    if (isAvail) onOpenBorrow(nb.device_number);
                    else if (isBorrowed) onOpenReturn(nb.device_number);
                  }}
                  className={`group relative rounded-2xl p-3.5 border transition-all duration-200 text-left flex flex-col justify-between ${
                    isAvail
                      ? 'bg-white border-slate-200/90 hover:border-indigo-400 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                      : isBorrowed
                      ? 'bg-amber-50/40 border-amber-200 hover:border-amber-400 hover:shadow-md hover:-translate-y-0.5 cursor-pointer'
                      : 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                  }`}
                  style={{ minHeight: '130px' }}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-lg font-black text-slate-900 group-hover:text-indigo-600 transition tracking-tight">
                        #{nb.device_number}
                      </span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isAvail
                            ? 'bg-emerald-500 shadow-xs shadow-emerald-200'
                            : isBorrowed
                            ? 'bg-amber-500 animate-pulse shadow-xs shadow-amber-200'
                            : 'bg-rose-500'
                        }`}
                      />
                    </div>

                    <div className="mt-1 text-[11px] font-mono font-semibold text-slate-500 truncate" title={nb.serial_number}>
                      {nb.serial_number}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5 font-medium">
                      {nb.brand_model}
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span
                      className={`font-bold ${
                        isAvail
                          ? 'text-emerald-700'
                          : isBorrowed
                          ? 'text-amber-800'
                          : 'text-rose-700'
                      }`}
                    >
                      {isAvail ? 'พร้อมยืม' : isBorrowed ? 'ถูกยืม' : 'ส่งซ่อม'}
                    </span>

                    {isAvail && (
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-bold group-hover:bg-indigo-600 group-hover:text-white transition">
                        กดยืม
                      </span>
                    )}
                    {isBorrowed && (
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-bold group-hover:bg-emerald-600 group-hover:text-white transition">
                        กดคืน
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIEW 2: Table Summary View */}
        {viewMode === 'table' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">หมายเลขเครื่อง</th>
                  <th className="px-4 py-3.5">Serial Number</th>
                  <th className="px-4 py-3.5">ยี่ห้อ / รุ่น</th>
                  <th className="px-4 py-3.5">สถานะ</th>
                  <th className="px-4 py-3.5 text-right">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredNotebooks.map((nb) => {
                  const isAvail = nb.status === 'available';
                  const isBorrowed = nb.status === 'borrowed';
                  const isMaint = nb.status === 'maintenance';

                  return (
                    <tr key={nb.device_number} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 font-mono font-black text-slate-900 text-sm">
                        #{nb.device_number}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600 font-semibold select-all">
                        {nb.serial_number}
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-medium">
                        {nb.brand_model}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isAvail
                              ? 'bg-emerald-100 text-emerald-800'
                              : isBorrowed
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isAvail ? 'bg-emerald-500' : isBorrowed ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                          />
                          <span>{isAvail ? 'พร้อมให้ยืม' : isBorrowed ? 'กำลังถูกยืม' : 'ส่งซ่อม/ชำรุด'}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {isAvail && (
                          <button
                            onClick={() => onOpenBorrow(nb.device_number)}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs shadow-2xs transition cursor-pointer"
                          >
                            ยืมเครื่อง
                          </button>
                        )}
                        {isBorrowed && (
                          <button
                            onClick={() => onOpenReturn(nb.device_number)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-2xs transition cursor-pointer"
                          >
                            รับคืน (Admin)
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredNotebooks.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-sm">
            ไม่พบโน้ตบุ๊กที่ตรงกับเงื่อนไขการค้นหา "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
}

