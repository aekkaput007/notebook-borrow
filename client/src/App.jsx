import React, { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import Navbar from './components/Navbar';
import OverdueBanner from './components/OverdueBanner';
import ScannerModal from './components/ScannerModal';
import BorrowModal from './components/BorrowModal';
import ReturnModal from './components/ReturnModal';
import StickerPrintModal from './components/StickerPrintModal';
import LoginModal from './components/LoginModal';

import HomePage from './pages/HomePage';
import AdminDashboard from './pages/AdminDashboard';
import NotebooksPage from './pages/NotebooksPage';
import HistoryPage from './pages/HistoryPage';

import { api } from './utils/api';

export default function App() {
  const [currentTab, setCurrentTab] = useState('home');
  const [notebooks, setNotebooks] = useState([]);
  const [overdueItems, setOverdueItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isBorrowOpen, setIsBorrowOpen] = useState(false);
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [isStickerPrintOpen, setIsStickerPrintOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [activeDeviceNumber, setActiveDeviceNumber] = useState('01');
  const [scanAlert, setScanAlert] = useState(null); // { type: 'warning' | 'error', title, message }

  // Admin user
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('notebook_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const loadData = async () => {
    try {
      const [nbRes, ovRes] = await Promise.all([
        api.getNotebooks(),
        api.getOverdue()
      ]);
      setNotebooks(nbRes.data || []);
      setOverdueItems(ovRes.data || []);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeviceSelectForBorrow = (devNum = '01') => {
    setScanAlert(null);
    const padded = String(devNum).padStart(2, '0');
    setActiveDeviceNumber(padded);
    setIsBorrowOpen(true);
  };

  const openReturnModalDirect = (devNum = '01') => {
    setScanAlert(null);
    const padded = String(devNum).padStart(2, '0');
    setActiveDeviceNumber(padded);
    setIsReturnOpen(true);
  };

  const handleDeviceSelectForReturn = (devNum = '01') => {
    if (!adminUser) {
      setIsLoginOpen(true);
      return;
    }
    openReturnModalDirect(devNum);
  };

  // Shared scan handler for both URL QR links (/?device=XX) and in-app ScannerModal
  const handleScannedDevice = async (scannedCode) => {
    const cleanCode = String(scannedCode || '').trim();
    if (!cleanCode) return;

    setScanAlert(null);
    try {
      const res = await api.getNotebookByIdentifier(cleanCode);
      const nb = res.data;

      if (nb.status === 'borrowed') {
        // Already borrowed -> open ReturnModal directly (admin login can be done inside modal)
        openReturnModalDirect(nb.device_number);
      } else if (nb.status === 'maintenance') {
        setScanAlert({
          type: 'warning',
          title: `เครื่อง #${nb.device_number} (${nb.serial_number}) อยู่ระหว่างส่งซ่อม/ชำรุด`,
          message: 'ไม่สามารถทำรายการยืมหรือรับคืนได้ในขณะนี้ กรุณาเลือกเครื่องอื่นหรือติดต่อผู้ดูแลระบบ'
        });
      } else {
        handleDeviceSelectForBorrow(nb.device_number);
      }
    } catch (err) {
      setScanAlert({
        type: 'error',
        title: `ไม่พบข้อมูลโน้ตบุ๊กสำหรับรหัส "${cleanCode}"`,
        message: err.message || 'กรุณาตรวจสอบหมายเลขเครื่องหรือ Serial Number อีกครั้ง'
      });
    }
  };

  // Smart scanner handler
  const handleScanSuccess = async (scannedCode) => {
    setIsScannerOpen(false);
    await handleScannedDevice(scannedCode);
  };

  useEffect(() => {
    loadData();

    // Check if opened with URL query e.g. /?device=01 or /?borrow=01
    const params = new URLSearchParams(window.location.search);
    const devParam = params.get('device') || params.get('borrow');
    if (devParam) {
      window.history.replaceState({}, '', window.location.pathname);
      handleScannedDevice(devParam);
    }
  }, []);

  const handleLoginSuccess = (user) => {
    setAdminUser(user);
    localStorage.setItem('notebook_admin_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setAdminUser(null);
    localStorage.removeItem('notebook_admin_user');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Overdue alert banner if any items are overdue */}
      <OverdueBanner
        overdueItems={overdueItems}
        onOpenHistory={() => setCurrentTab('history')}
        onOpenReturn={(devNum) => handleDeviceSelectForReturn(devNum)}
      />

      {/* Main Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        adminUser={adminUser}
        onOpenLogin={() => setIsLoginOpen(true)}
        onLogout={handleLogout}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenStickerPrint={() => setIsStickerPrintOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {scanAlert && (
          <div
            className={`mb-6 rounded-2xl p-4 border shadow-xs flex items-start justify-between gap-3 animate-in fade-in duration-200 ${
              scanAlert.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  scanAlert.type === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">{scanAlert.title}</h4>
                <p className="text-xs mt-0.5 opacity-90">{scanAlert.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setScanAlert(null)}
              className="p-1 rounded-lg hover:bg-black/5 transition cursor-pointer shrink-0"
              title="ปิดการแจ้งเตือน"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm">กำลังเชื่อมต่อฐานข้อมูลและโหลดข้อมูลเครื่อง...</p>
          </div>
        ) : (
          <>
            {currentTab === 'home' && (
              <HomePage
                notebooks={notebooks}
                onOpenBorrow={(devNum) => handleDeviceSelectForBorrow(devNum)}
                onOpenReturn={(devNum) => handleDeviceSelectForReturn(devNum)}
                onOpenScanner={() => setIsScannerOpen(true)}
              />
            )}

            {currentTab === 'dashboard' && (
              <AdminDashboard
                onNavigateTab={(tab) => setCurrentTab(tab)}
                onOpenStickerPrint={() => setIsStickerPrintOpen(true)}
                onOpenReturn={(devNum) => handleDeviceSelectForReturn(devNum)}
                adminUser={adminUser}
                onOpenLogin={() => setIsLoginOpen(true)}
              />
            )}

            {currentTab === 'notebooks' && (
              <NotebooksPage
                notebooks={notebooks}
                onReloadNotebooks={loadData}
                onOpenStickerPrint={() => setIsStickerPrintOpen(true)}
                adminUser={adminUser}
                onOpenLogin={() => setIsLoginOpen(true)}
              />
            )}

            {currentTab === 'history' && (
              <HistoryPage
                onOpenReturn={(devNum) => handleDeviceSelectForReturn(devNum)}
                adminUser={adminUser}
                onOpenLogin={() => setIsLoginOpen(true)}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-xs border-t border-slate-200/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-medium text-slate-600">ระบบบริหารจัดการการยืม-คืน โน้ตบุ๊กสำนักงาน (01–99)</span>
          <span className="font-mono text-[11px] bg-slate-100 text-slate-500 px-2.5 py-1 rounded-lg border border-slate-200/70">
            Node.js + React + SQLite
          </span>
        </div>
      </footer>

      {/* Modals */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      <BorrowModal
        isOpen={isBorrowOpen}
        onClose={() => setIsBorrowOpen(false)}
        initialDeviceNumber={activeDeviceNumber}
        onBorrowSuccess={() => loadData()}
        onSwitchToReturn={(devNum) => {
          setIsBorrowOpen(false);
          openReturnModalDirect(devNum);
        }}
      />

      <ReturnModal
        isOpen={isReturnOpen}
        onClose={() => setIsReturnOpen(false)}
        initialDeviceNumber={activeDeviceNumber}
        onReturnSuccess={() => loadData()}
        adminUser={adminUser}
        onOpenLogin={() => setIsLoginOpen(true)}
      />

      <StickerPrintModal
        isOpen={isStickerPrintOpen}
        onClose={() => setIsStickerPrintOpen(false)}
        notebooks={notebooks}
      />

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
