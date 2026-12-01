import React, { useEffect, useState } from 'react';
import { History, Search, FileSpreadsheet, Download, RefreshCw, Calendar, Clock, AlertTriangle, Phone, Building, User, FileText, Lock, X, PenTool } from 'lucide-react';
import { api } from '../utils/api';
import { exportRecordsToExcel, exportRecordsToCSV } from '../utils/exportExcel';

export default function HistoryPage({ onOpenReturn, adminUser, onOpenLogin }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewerModal, setViewerModal] = useState(null); // { type: 'attachment' | 'signature', record }

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const loadRecords = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getRecords({
        q: searchQuery,
        status: statusFilter,
        startDate,
        endDate
      });
      setRecords(res.data);
    } catch (err) {
      setError(err.message || 'ไม่สามารถโหลดข้อมูลประวัติได้');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [statusFilter, startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadRecords();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              ประวัติและรายงานการยืม-คืน โน้ตบุ๊ก
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ค้นหาและกรองข้อมูลตามชื่อผู้ยืม, แผนก, เบอร์โทร, หมายเลขเครื่อง พร้อม Export รายงาน
            </p>
          </div>
        </div>

        {/* Export & Refresh Buttons */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={loadRecords}
            className="px-3 py-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-100 hover:text-slate-900 transition flex items-center gap-1.5 cursor-pointer"
            title="รีเฟรชข้อมูล"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>รีเฟรช</span>
          </button>

          <button
            onClick={() => exportRecordsToExcel(records)}
            className="px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition flex items-center gap-1.5 shadow-sm shadow-emerald-200 cursor-pointer"
            title="ดาวน์โหลดเป็นไฟล์ Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export เป็น Excel (.xlsx)</span>
          </button>

          <button
            onClick={() => exportRecordsToCSV(records)}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 hover:border-slate-300 transition flex items-center gap-1.5 shadow-2xs cursor-pointer"
            title="ดาวน์โหลดเป็นไฟล์ CSV"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Box */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3.5">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {/* Search Input */}
          <div className="relative md:col-span-2">
            <input
              type="text"
              placeholder="ค้นหา: ชื่อผู้ยืม, แผนก, เบอร์โทร, เลขเครื่อง, Serial..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:outline-none transition"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-slate-50 focus:bg-white transition"
            >
              <option value="all">สถานะทั้งหมด</option>
              <option value="borrowed">กำลังยืม (ยังไม่คืน)</option>
              <option value="returned">คืนแล้วเรียบร้อย</option>
              <option value="overdue">เกินกำหนดคืน (เตือน)</option>
            </select>
          </div>

          {/* Search Button */}
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>ค้นหา</span>
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3.5 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-xs font-semibold transition cursor-pointer"
              title="ล้างตัวกรอง"
            >
              ล้าง
            </button>
          </div>
        </form>

        {/* Date Range Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="flex items-center gap-1.5 font-semibold text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            <span>กรองตามวันที่ยืม:</span>
          </span>
          <div className="flex items-center gap-1.5">
            <span>จาก</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span>ถึง</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
          <span className="text-xs text-slate-400 ml-auto font-mono">
            พบทั้งหมด <strong className="text-slate-700">{records.length}</strong> รายการ
          </span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {/* Records Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 text-xs">
            <Clock className="w-4 h-4 animate-spin mr-2" />
            <span>กำลังโหลดข้อมูลประวัติ...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3.5">เครื่อง</th>
                  <th className="px-4 py-3.5">หมายเลขประจำเครื่อง (Serial No.)</th>
                  <th className="px-4 py-3.5">ชื่อ-นามสกุล ผู้ยืม</th>
                  <th className="px-4 py-3.5">หน่วยงาน / แผนก</th>
                  <th className="px-4 py-3.5">เบอร์โทรศัพท์</th>
                  <th className="px-4 py-3.5">วันที่ยืม</th>
                  <th className="px-4 py-3.5">กำหนดคืน</th>
                  <th className="px-4 py-3.5">วันที่คืนจริง</th>
                  <th className="px-4 py-3.5">ผู้ส่งคืน</th>
                  <th className="px-4 py-3.5">สถานะ</th>
                  <th className="px-4 py-3.5">วัตถุประสงค์</th>
                  <th className="px-4 py-3.5 text-center">ใบแนบข้อความ</th>
                  <th className="px-4 py-3.5 text-center">ลายเซ็นผู้คืน</th>
                  <th className="px-4 py-3.5 text-right">การจัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">
                      #{r.device_number}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 select-all font-semibold">
                      {r.serial_number}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{r.borrower_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <Building className="w-3 h-3 text-slate-400" />
                        <span>{r.department}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{r.phone_number}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {r.borrow_date || '-'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-medium">
                      <span className={r.is_overdue ? 'text-rose-600 font-bold' : 'text-slate-700'}>
                        {r.expected_return_date}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {r.actual_return_date || '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 whitespace-nowrap font-medium">
                      {r.returned_by || '-'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {r.status === 'returned' ? (
                        <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold text-[11px]">
                          ✓ คืนแล้ว
                        </span>
                      ) : r.is_overdue ? (
                        <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-bold text-[11px] animate-pulse">
                          ⚠ เกินกำหนด
                        </span>
                      ) : (
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-semibold text-[11px]">
                          ● กำลังยืม
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 max-w-[150px] truncate" title={r.purpose}>
                      {r.purpose || '-'}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {r.attachment_image ? (
                        adminUser ? (
                          <button
                            onClick={() => setViewerModal({ type: 'attachment', record: r })}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-semibold transition cursor-pointer shadow-2xs"
                            title="คลิกเพื่อดูใบแนบบันทึกข้อความ"
                          >
                            <FileText className="w-3.5 h-3.5 text-indigo-600" />
                            <span>ดูใบแนบ</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onOpenLogin && onOpenLogin()}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded-lg text-[11px] font-medium transition cursor-pointer"
                            title="เข้าสู่ระบบ Admin เพื่อดูใบแนบเอกสาร"
                          >
                            <Lock className="w-3 h-3 text-slate-400" />
                            <span>เฉพาะ Admin</span>
                          </button>
                        )
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {r.return_signature ? (
                        adminUser ? (
                          <button
                            onClick={() => setViewerModal({ type: 'signature', record: r })}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-semibold transition cursor-pointer shadow-2xs"
                            title="คลิกเพื่อดูลายเซ็นผู้ส่งคืน"
                          >
                            <PenTool className="w-3.5 h-3.5 text-emerald-600" />
                            <span>ดูลายเซ็น</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => onOpenLogin && onOpenLogin()}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded-lg text-[11px] font-medium transition cursor-pointer"
                            title="เข้าสู่ระบบ Admin เพื่อดูลายเซ็นผู้ส่งคืน"
                          >
                            <Lock className="w-3 h-3 text-slate-400" />
                            <span>เฉพาะ Admin</span>
                          </button>
                        )
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {r.status === 'borrowed' && (
                        <button
                          onClick={() => onOpenReturn && onOpenReturn(r.device_number)}
                          className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-[11px] font-semibold hover:bg-emerald-700 transition"
                        >
                          รับคืน
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && records.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-sm">
            ไม่พบประวัติการยืม-คืนตามเงื่อนไขที่เลือก
          </div>
        )}
      </div>

      {/* Attachment / Return Signature Viewer Modal */}
      {viewerModal && (() => {
        const isSig = viewerModal.type === 'signature';
        const rec = viewerModal.record;
        const imgSrc = isSig ? rec.return_signature : rec.attachment_image;
        const downloadName = isSig
          ? `signature-notebook-${rec.device_number}-${rec.returned_by || rec.borrower_name}.png`
          : `memo-notebook-${rec.device_number}-${rec.borrower_name}.jpg`;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-200">
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100">
              {/* Header */}
              <div className={`bg-gradient-to-r ${isSig ? 'from-slate-900 via-emerald-950 to-slate-900' : 'from-slate-900 via-indigo-950 to-slate-900'} text-white px-6 py-4 flex items-center justify-between border-b border-slate-800`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl border ${isSig ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' : 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30'}`}>
                    {isSig ? <PenTool className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold tracking-tight">
                      {isSig
                        ? `ลายเซ็นผู้ส่งคืนโน้ตบุ๊ก (เครื่อง #${rec.device_number})`
                        : `ใบแนบบันทึกข้อความ (เครื่อง #${rec.device_number})`}
                    </h4>
                    <p className="text-[11px] text-slate-300/80">
                      {isSig
                        ? `ผู้ส่งคืน: ${rec.returned_by || rec.borrower_name} • วันที่คืน: ${rec.actual_return_date || '-'}`
                        : `ผู้ยืม: ${rec.borrower_name} (${rec.department}) • วันที่ยืม: ${rec.borrow_date || '-'}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={imgSrc}
                    download={downloadName}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition"
                    title="ดาวน์โหลดภาพต้นฉบับ"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>ดาวน์โหลด</span>
                  </a>
                  <button
                    onClick={() => setViewerModal(null)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Image Content */}
              <div className={`p-6 flex-1 overflow-auto flex items-center justify-center min-h-[260px] ${isSig ? 'bg-slate-100' : 'bg-slate-950'}`}>
                <img
                  src={imgSrc}
                  alt={isSig ? `ลายเซ็นผู้ส่งคืน ${rec.returned_by || rec.borrower_name}` : `ใบแนบข้อความ ${rec.borrower_name}`}
                  className={isSig
                    ? 'max-h-[55vh] w-auto max-w-full rounded-2xl bg-white p-4 border border-slate-200 shadow-md object-contain'
                    : 'max-h-[70vh] w-auto max-w-full rounded-xl shadow-lg object-contain'}
                />
              </div>

              {/* Footer */}
              <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Serial: <strong className="font-mono text-slate-800">{rec.serial_number}</strong>
                  {isSig && rec.borrower_name && (
                    <span className="ml-3">ผู้ยืมเดิม: <strong className="text-slate-700">{rec.borrower_name}</strong></span>
                  )}
                </span>
                <button
                  onClick={() => setViewerModal(null)}
                  className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-semibold transition cursor-pointer"
                >
                  ปิดหน้าต่าง
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

