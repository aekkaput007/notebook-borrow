import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Laptop, User, Building, Phone, Calendar, FileText, Lock, PenTool } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../utils/api';
import SignaturePad from './SignaturePad';

export default function ReturnModal({ isOpen, onClose, initialDeviceNumber = '', onReturnSuccess, adminUser, onOpenLogin }) {
  const [deviceNumber, setDeviceNumber] = useState('');
  const [notebookInfo, setNotebookInfo] = useState(null);
  const [activeBorrow, setActiveBorrow] = useState(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [infoError, setInfoError] = useState('');
  const [returnNotes, setReturnNotes] = useState('สภาพตัวเครื่องปกติ อุปกรณ์ครบถ้วน');
  const [returnedBy, setReturnedBy] = useState('');
  const [returnSignature, setReturnSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showAttachmentPreview, setShowAttachmentPreview] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitError('');
      setInfoError('');
      setReturnNotes('สภาพตัวเครื่องปกติ อุปกรณ์ครบถ้วน');
      setReturnedBy('');
      setReturnSignature(null);

      const targetNum = initialDeviceNumber || '01';
      setDeviceNumber(targetNum);
      lookupNotebook(targetNum);
    }
  }, [isOpen, initialDeviceNumber]);

  const lookupNotebook = async (num) => {
    if (!num) return;
    setLoadingInfo(true);
    setInfoError('');
    setReturnSignature(null);
    try {
      const res = await api.getNotebookByIdentifier(num);
      setNotebookInfo(res.data);
      if (res.activeBorrow) {
        setActiveBorrow(res.activeBorrow);
        setReturnedBy(res.activeBorrow.borrower_name || '');
      } else {
        setActiveBorrow(null);
        setReturnedBy('');
        if (res.data.status === 'available') {
          setInfoError('โน้ตบุ๊กเครื่องนี้อยู่ในสถานะ "พร้อมใช้งาน" (ไม่ได้ถูกยืมอยู่)');
        }
      }
    } catch {
      setNotebookInfo(null);
      setActiveBorrow(null);
      setReturnedBy('');
      setInfoError('ไม่พบหมายเลขเครื่องนี้ในระบบ');
    } finally {
      setLoadingInfo(false);
    }
  };

  const handleDeviceChange = (e) => {
    const val = e.target.value;
    setDeviceNumber(val);
    lookupNotebook(val);
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    if (!adminUser) {
      setSubmitError('การกดรับคืนเครื่องต้องใช้สิทธิ์ผู้ดูแลระบบ (Admin) เท่านั้น');
      if (onOpenLogin) onOpenLogin();
      return;
    }

    if (!notebookInfo || !activeBorrow) {
      setSubmitError('ไม่พบรายการยืมที่ต้องคืนสำหรับเครื่องนี้');
      return;
    }

    if (!returnedBy.trim()) {
      setSubmitError('กรุณาระบุชื่อ-นามสกุลผู้ส่งคืนเครื่อง');
      return;
    }

    if (!returnSignature) {
      setSubmitError('กรุณาให้ผู้ส่งคืนเซ็นชื่อในช่องลายเซ็นก่อนยืนยันการรับคืนเครื่อง');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await api.returnNotebook({
        device_number: notebookInfo.device_number,
        record_id: activeBorrow.id,
        notes: returnNotes.trim(),
        returned_by: returnedBy.trim(),
        return_signature: returnSignature
      });

      confetti({
        particleCount: 70,
        spread: 50,
        origin: { y: 0.6 }
      });

      if (onReturnSuccess) onReturnSuccess(res.data);
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'บันทึกการรับคืนไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-auto border border-slate-100">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">บันทึกรับคืนโน้ตบุ๊ก</h3>
              <p className="text-xs text-emerald-200/80">ตรวจสอบสภาพเครื่องและยืนยันการรับคืน (Admin)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleReturn} className="p-6 space-y-4">
          {submitError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Admin Permission Status Banner */}
          {!adminUser ? (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>การกดรับคืนเครื่องต้องใช้สิทธิ์ <strong>Admin</strong> เท่านั้น</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenLogin && onOpenLogin()}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-xs transition cursor-pointer shrink-0 shadow-2xs"
              >
                เข้าสู่ระบบ Admin
              </button>
            </div>
          ) : (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>ผู้ตรวจรับคืน (Admin): <strong>{adminUser.full_name}</strong></span>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                มีสิทธิ์รับคืน
              </span>
            </div>
          )}

          {/* Device Selection & Info */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <Laptop className="w-3.5 h-3.5 text-emerald-600" />
                <span>ระบุเครื่องที่ต้องการคืน</span>
              </label>
              {notebookInfo && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                  notebookInfo.status === 'borrowed'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {notebookInfo.status === 'borrowed' ? '● มีรายการกำลังยืม' : '● ว่าง (ไม่ได้ถูกยืม)'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">หมายเลขเครื่อง (01-99)</label>
                <select
                  value={deviceNumber}
                  onChange={handleDeviceChange}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
                >
                  {Array.from({ length: 99 }, (_, i) => {
                    const num = String(i + 1).padStart(2, '0');
                    return (
                      <option key={num} value={num}>
                        เครื่องหมายเลข {num}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">หมายเลขประจำเครื่อง (Serial No.)</label>
                <input
                  type="text"
                  readOnly
                  value={loadingInfo ? 'กำลังโหลด...' : (notebookInfo ? notebookInfo.serial_number : '-')}
                  className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-sm font-mono text-slate-700"
                />
              </div>
            </div>

            {infoError && (
              <p className="text-xs text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200">
                {infoError}
              </p>
            )}
          </div>

          {/* Active Borrower Information Card */}
          {activeBorrow && (
            <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 uppercase">ข้อมูลผู้ยืมในปัจจุบัน</span>
                {activeBorrow.is_overdue && (
                  <span className="text-[11px] bg-rose-600 text-white px-2 py-0.5 rounded-full font-bold animate-pulse">
                    เกินกำหนดส่งคืน!
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block">ผู้ยืม:</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {activeBorrow.borrower_name}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">หน่วยงาน:</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    {activeBorrow.department}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">เบอร์โทร:</span>
                  <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {activeBorrow.phone_number}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">กำหนดวันคืน:</span>
                  <span className={`font-semibold flex items-center gap-1 mt-0.5 ${activeBorrow.is_overdue ? 'text-rose-600' : 'text-slate-800'}`}>
                    <Calendar className="w-3.5 h-3.5" />
                    {activeBorrow.expected_return_date}
                  </span>
                </div>

                {activeBorrow.attachment_image && (
                  <div className="col-span-2 pt-2 border-t border-indigo-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-600 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-indigo-600" />
                      มีภาพถ่ายใบแนบบันทึกข้อความ
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAttachmentPreview(true)}
                      className="text-[11px] text-indigo-700 bg-white border border-indigo-200 hover:bg-indigo-50 px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer"
                    >
                      ดูใบแนบ
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Inspection / Return Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ผลการตรวจรับ / บันทึกสภาพเครื่องตอนคืน
            </label>
            <input
              type="text"
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              placeholder="เช่น สภาพเครื่องปกติ พร้อมสายชาร์จและกระเป๋า"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Returner Name & Signature Section */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-emerald-600" />
                <span>ลงนามผู้ส่งคืนเครื่อง</span>
                <span className="text-rose-500 font-bold">*</span>
              </label>
              {activeBorrow?.borrower_name && returnedBy !== activeBorrow.borrower_name && (
                <button
                  type="button"
                  onClick={() => setReturnedBy(activeBorrow.borrower_name)}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded-md transition cursor-pointer"
                >
                  ใช้ชื่อผู้ยืม
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ชื่อ-นามสกุล ผู้ส่งคืน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  disabled={!activeBorrow || !adminUser}
                  value={returnedBy}
                  onChange={(e) => setReturnedBy(e.target.value)}
                  placeholder="ระบุชื่อผู้ส่งคืน (กรณีฝากผู้อื่นมาคืนแทน ให้แก้เป็นชื่อผู้ส่งคืนจริง)"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                ค่าเริ่มต้นคือชื่อผู้ยืม — สามารถแก้ไขได้หากฝากผู้อื่นมาส่งคืนแทน
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                ลายเซ็นผู้ส่งคืน <span className="text-rose-500">*</span>
              </label>
              <SignaturePad
                value={returnSignature}
                onChange={setReturnSignature}
                disabled={!activeBorrow || !adminUser}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-100 transition cursor-pointer"
            >
              ปิด
            </button>
            <button
              type="submit"
              disabled={submitting || !activeBorrow || !adminUser || !returnedBy.trim() || !returnSignature}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium text-white shadow-md flex items-center gap-2 transition ${
                activeBorrow && adminUser && returnedBy.trim() && returnSignature
                  ? 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200 cursor-pointer'
                  : 'bg-slate-400 cursor-not-allowed'
              }`}
            >
              {adminUser ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {submitting
                  ? 'กำลังบันทึก...'
                  : !adminUser
                  ? 'ต้องใช้สิทธิ์ Admin ในการรับคืน'
                  : !returnSignature
                  ? 'กรุณาเซ็นชื่อผู้ส่งคืนก่อนยืนยัน'
                  : 'ยืนยันการรับคืนเครื่อง'}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Attachment Image Preview Modal */}
      {showAttachmentPreview && activeBorrow && activeBorrow.attachment_image && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] border border-slate-100">
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-indigo-500/20 text-indigo-300 rounded-lg border border-indigo-400/30">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold tracking-tight">
                  ใบแนบบันทึกข้อความ (เครื่อง #{activeBorrow.device_number})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowAttachmentPreview(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-950 flex-1 overflow-auto flex items-center justify-center">
              <img
                src={activeBorrow.attachment_image}
                alt="ใบแนบบันทึกข้อความ"
                className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowAttachmentPreview(false)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

