import React, { useState, useEffect, useRef } from 'react';
import { X, Laptop, User, Building, Phone, Calendar, CheckCircle2, AlertTriangle, Camera, RefreshCw, Trash2, ArrowUpRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../utils/api';

export default function BorrowModal({ isOpen, onClose, initialDeviceNumber = '', onBorrowSuccess, onSwitchToReturn }) {
  const [deviceNumber, setDeviceNumber] = useState('');
  const [notebookInfo, setNotebookInfo] = useState(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [infoError, setInfoError] = useState('');

  // Form Fields
  const [borrowerName, setBorrowerName] = useState('');
  const [department, setDepartment] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [expectedReturnDate, setExpectedReturnDate] = useState('');
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Attachment Image
  const [attachmentImage, setAttachmentImage] = useState(null);
  const [compressing, setCompressing] = useState(false);
  const fileInputRef = useRef(null);

  // Pre-set default expected return date to 3 days ahead
  useEffect(() => {
    if (isOpen) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + 3);
      setExpectedReturnDate(targetDate.toISOString().split('T')[0]);
      setSubmitError('');
      setInfoError('');
      setAttachmentImage(null);
      setCompressing(false);

      if (initialDeviceNumber) {
        setDeviceNumber(initialDeviceNumber);
        lookupNotebook(initialDeviceNumber);
      } else {
        setDeviceNumber('01');
        lookupNotebook('01');
      }
    }
  }, [isOpen, initialDeviceNumber]);

  // Handle camera capture and compress image
  const handleImageCapture = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    setCompressing(true);
    setSubmitError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1280;
        const MAX_HEIGHT = 1280;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Compress to JPEG with 0.82 quality for crisp text + lightweight file
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
        setAttachmentImage(compressedDataUrl);
        setCompressing(false);
      };
      img.onerror = () => {
        setSubmitError('ไม่สามารถประมวลผลไฟล์ภาพได้ กรุณาลองใหม่อีกครั้ง');
        setCompressing(false);
      };
      img.src = event.target.result;
    };
    reader.onerror = () => {
      setSubmitError('เกิดข้อผิดพลาดในการอ่านไฟล์ภาพ');
      setCompressing(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Lookup notebook whenever deviceNumber changes
  const lookupNotebook = async (num) => {
    if (!num) {
      setNotebookInfo(null);
      return;
    }
    setLoadingInfo(true);
    setInfoError('');
    try {
      const res = await api.getNotebookByIdentifier(num);
      setNotebookInfo(res.data);
      if (res.data.status === 'borrowed') {
        setInfoError(`เครื่องนี้กำลังถูกยืมอยู่โดย ${res.activeBorrow ? res.activeBorrow.borrower_name : 'ผู้อื่น'}`);
      } else if (res.data.status === 'maintenance') {
        setInfoError('เครื่องนี้อยู่ในระหว่างส่งซ่อม/ชำรุด ไม่สามารถยืมได้');
      }
    } catch (err) {
      setNotebookInfo(null);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notebookInfo) {
      setSubmitError('กรุณาเลือกหมายเลขเครื่องที่ถูกต้อง');
      return;
    }

    if (notebookInfo.status !== 'available') {
      setSubmitError('เครื่องนี้ไม่พร้อมให้ยืมในขณะนี้');
      return;
    }

    if (!borrowerName.trim() || !department.trim() || !phoneNumber.trim() || !expectedReturnDate) {
      setSubmitError('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    if (!attachmentImage) {
      setSubmitError('กรุณาถ่ายภาพใบแนบบันทึกข้อความก่อนยืนยันการยืม (จำเป็น)');
      return;
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await api.borrowNotebook({
        device_number: notebookInfo.device_number,
        borrower_name: borrowerName.trim(),
        department: department.trim(),
        phone_number: phoneNumber.trim(),
        expected_return_date: expectedReturnDate,
        purpose: purpose.trim(),
        notes: notes.trim(),
        attachment_image: attachmentImage
      });

      // Celebration effect!
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 }
      });

      // Reset form
      setBorrowerName('');
      setDepartment('');
      setPhoneNumber('');
      setPurpose('');
      setNotes('');
      setAttachmentImage(null);
      onBorrowSuccess && onBorrowSuccess(res.data);
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'บันทึกการยืมไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden my-8 border border-slate-100">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-400/30">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight">แบบฟอร์มยืมคอมพิวเตอร์โน้ตบุ๊ก</h3>
              <p className="text-xs text-indigo-200/80">กรอกข้อมูลผู้ยืม กำหนดวันคืน และถ่ายภาพใบแนบ</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {submitError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Section 1: Notebook Auto-fill Information */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1">
                <Laptop className="w-3.5 h-3.5 text-indigo-600" />
                <span>ข้อมูลเครื่องโน้ตบุ๊ก</span>
              </label>
              {notebookInfo && (
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                  notebookInfo.status === 'available' 
                    ? 'bg-emerald-100 text-emerald-800' 
                    : notebookInfo.status === 'borrowed'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {notebookInfo.status === 'available' ? '● พร้อมให้ยืม' : notebookInfo.status === 'borrowed' ? '● ถูกยืมอยู่' : '● ส่งซ่อม'}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Select or type Device Number */}
              <div>
                <label className="block text-xs text-slate-600 mb-1">หมายเลขเครื่อง (01-99)</label>
                <select
                  value={deviceNumber}
                  onChange={handleDeviceChange}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm font-semibold text-indigo-900 focus:ring-2 focus:ring-indigo-500"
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

              {/* Serial Number Auto-filled! */}
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  หมายเลขประจำเครื่อง (Serial No.)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    value={loadingInfo ? 'กำลังโหลดข้อมูล...' : (notebookInfo ? notebookInfo.serial_number : '-')}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-sm font-mono text-slate-700 select-all"
                  />
                  {notebookInfo && (
                    <span className="absolute right-2 top-2 text-[10px] text-emerald-600 bg-emerald-50 px-1 rounded border border-emerald-200">
                      Auto
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Model & Spec preview */}
            {notebookInfo && (
              <div className="text-xs text-slate-500 pt-1 flex items-center justify-between border-t border-slate-200">
                <span>รุ่น: <strong className="text-slate-700">{notebookInfo.brand_model}</strong></span>
                {notebookInfo.notes && <span className="text-slate-400">({notebookInfo.notes})</span>}
              </div>
            )}

            {infoError && (
              notebookInfo && notebookInfo.status === 'borrowed' && onSwitchToReturn ? (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <p className="text-xs text-amber-800 flex items-center gap-1.5 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{infoError}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => onSwitchToReturn(notebookInfo.device_number)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 shadow-2xs transition cursor-pointer shrink-0"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>สลับไปหน้ารับคืนเครื่องนี้</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-rose-600 flex items-center gap-1 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {infoError}
                </p>
              )
            )}
          </div>

          {/* Section 2: Borrower Information */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>ข้อมูลผู้ยืม</span>
            </h4>

            {/* Borrower Name */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ชื่อ-นามสกุล ผู้ยืม <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="เช่น นายสมชาย ใจดี"
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Department */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  หน่วยงาน / แผนก <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="เช่น ฝ่ายการเงิน / HR"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <Building className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  เบอร์โทรศัพท์ติดต่อ <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="เช่น 081-234-5678"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                </div>
              </div>
            </div>

            {/* Expected Return Date */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                กำหนดวันส่งคืน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={expectedReturnDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setExpectedReturnDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Purpose */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">วัตถุประสงค์การยืม</label>
              <input
                type="text"
                placeholder="เช่น นำไปอบรมภายนอก, ปฏิบัติงานนอกสถานที่"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 3: Attachment Memo (ภาพถ่ายใบแนบบันทึกข้อความ) */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-indigo-600" />
                <span>ภาพถ่ายใบแนบบันทึกข้อความ</span>
                <span className="text-rose-500 font-bold">*</span>
              </label>
              {attachmentImage && (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ถ่ายภาพเรียบร้อย
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500">
              กรุณาถ่ายภาพเอกสารบันทึกข้อความขออนุมัติยืม เพื่อใช้เป็นหลักฐานประกอบการยืมเครื่อง
            </p>

            {/* Hidden native camera/file input */}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={fileInputRef}
              onChange={handleImageCapture}
              className="hidden"
            />

            {!attachmentImage ? (
              <button
                type="button"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                disabled={compressing}
                className="w-full border-2 border-dashed border-indigo-300 hover:border-indigo-500 bg-white hover:bg-indigo-50/50 rounded-xl p-5 text-center transition group flex flex-col items-center justify-center gap-2 cursor-pointer shadow-2xs"
              >
                <div className="w-12 h-12 rounded-full bg-indigo-100 group-hover:bg-indigo-600 group-hover:text-white text-indigo-600 flex items-center justify-center transition shadow-xs">
                  <Camera className="w-6 h-6 transition-transform group-hover:scale-110" />
                </div>
                <div>
                  <div className="text-sm font-bold text-indigo-900 group-hover:text-indigo-950">
                    {compressing ? 'กำลังประมวลผลรูปภาพ...' : 'กดเพื่อเปิดกล้องถ่ายภาพใบแนบ'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    (บนมือถือจะเปิดกล้องถ่ายภาพทันที / บนคอมพิวเตอร์สามารถเลือกไฟล์รูปภาพได้)
                  </div>
                </div>
              </button>
            ) : (
              <div className="relative rounded-xl border border-emerald-200 bg-white overflow-hidden p-3 shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 group">
                    <img
                      src={attachmentImage}
                      alt="พรีวิวใบแนบบันทึกข้อความ"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>แนบภาพใบแนบเรียบร้อยแล้ว</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      ภาพจะถูกจัดเก็บในระบบอย่างปลอดภัย เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถตรวจสอบเอกสารได้
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current && fileInputRef.current.click()}
                        className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg border border-indigo-200 flex items-center gap-1 transition cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>ถ่ายใหม่</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAttachmentImage(null)}
                        className="px-2.5 py-1 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg border border-rose-200 flex items-center gap-1 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ลบรูป</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-sm font-medium hover:bg-slate-100 transition"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting || (notebookInfo && notebookInfo.status !== 'available')}
              className={`px-6 py-2.5 rounded-xl text-sm font-medium text-white shadow-md flex items-center gap-2 transition ${
                notebookInfo && notebookInfo.status === 'available'
                  ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'
                  : 'bg-slate-400 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{submitting ? 'กำลังบันทึก...' : 'ยืนยันการยืมเครื่อง'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

