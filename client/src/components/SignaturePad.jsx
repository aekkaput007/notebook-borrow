import React, { useRef, useState, useEffect } from 'react';
import { PenTool, Eraser, Maximize2, Check, X } from 'lucide-react';

/**
 * Low-level HTML5 Canvas drawing surface supporting mouse, touch, and stylus via Pointer Events.
 */
function SignatureCanvas({
  width = 640,
  height = 220,
  initialImage = null,
  disabled = false,
  onStrokeEnd,
  clearSignal = 0,
  className = ''
}) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const hasDrawnRef = useRef(Boolean(initialImage));

  // Repaint when clearSignal changes or initialImage updates
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (initialImage) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        hasDrawnRef.current = true;
      };
      img.src = initialImage;
    } else {
      hasDrawnRef.current = false;
    }
  }, [initialImage, clearSignal]);

  const getCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e) => {
    if (disabled) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    const pt = getCanvasPoint(e);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = width > 700 ? 3.5 : 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    // Draw dot on tap so single taps still register cleanly
    ctx.lineTo(pt.x + 0.01, pt.y + 0.01);
    ctx.stroke();

    drawingRef.current = true;
    hasDrawnRef.current = true;
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || disabled) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const finishStroke = (e) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && e?.pointerId !== undefined) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}
    }
    if (canvas && hasDrawnRef.current && onStrokeEnd) {
      onStrokeEnd(canvas.toDataURL('image/png'));
    }
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishStroke}
      onPointerCancel={finishStroke}
      className={`touch-none select-none block w-full h-full ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-crosshair'} ${className}`}
    />
  );
}

/**
 * Signature pad with inline drawing, clear button, and fullscreen signing overlay for mobile/tablet.
 */
export default function SignaturePad({ value, onChange, disabled = false }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [draftSignature, setDraftSignature] = useState(null);
  const [inlineClearSignal, setInlineClearSignal] = useState(0);
  const [modalClearSignal, setModalClearSignal] = useState(0);

  const handleClearInline = () => {
    setInlineClearSignal((s) => s + 1);
    onChange(null);
  };

  const openFullscreen = () => {
    if (disabled) return;
    setDraftSignature(value || null);
    setModalClearSignal((s) => s + 1);
    setIsFullscreen(true);
  };

  const handleConfirmFullscreen = () => {
    onChange(draftSignature);
    setInlineClearSignal((s) => s + 1);
    setIsFullscreen(false);
  };

  return (
    <div className="space-y-2">
      {/* Inline Signature Box */}
      <div className="relative bg-white border-2 border-dashed border-slate-300 rounded-xl overflow-hidden transition hover:border-emerald-400">
        {/* Baseline guide */}
        <div className="pointer-events-none absolute inset-x-5 bottom-6 border-b border-slate-200/90" />

        {!value && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-xs gap-1">
            <PenTool className="w-4 h-4 text-slate-300" />
            <span>ใช้นิ้วหรือเมาส์เซ็นชื่อผู้ส่งคืนที่นี่</span>
          </div>
        )}

        <div className="h-32 w-full relative z-10">
          <SignatureCanvas
            width={640}
            height={220}
            initialImage={value}
            clearSignal={inlineClearSignal}
            disabled={disabled}
            onStrokeEnd={(dataUrl) => onChange(dataUrl)}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearInline}
            disabled={disabled || !value}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-rose-600 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 font-medium cursor-pointer"
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>ล้างลายเซ็น</span>
          </button>

          <button
            type="button"
            onClick={openFullscreen}
            disabled={disabled}
            className="px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1 font-semibold cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>ขยายเต็มจอเพื่อเซ็น</span>
          </button>
        </div>

        <span className={`text-[11px] font-semibold ${value ? 'text-emerald-600' : 'text-amber-600'}`}>
          {value ? '✓ เซ็นชื่อเรียบร้อยแล้ว' : '* จำเป็นต้องเซ็นชื่อ'}
        </span>
      </div>

      {/* Fullscreen Signature Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-3 sm:p-6 animate-in fade-in duration-150">
          <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">
            <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30">
                  <PenTool className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold">เซ็นชื่อผู้ส่งคืนโน้ตบุ๊ก (เต็มหน้าจอ)</h4>
                  <p className="text-[11px] text-emerald-200/80">ลงลายมือชื่อด้วยนิ้ว ปากกา หรือเมาส์ในกรอบด้านล่าง</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 bg-slate-50">
              <div className="relative bg-white border-2 border-dashed border-emerald-400 rounded-2xl overflow-hidden shadow-inner h-64 sm:h-80">
                <div className="pointer-events-none absolute inset-x-8 bottom-10 border-b border-slate-200" />
                {!draftSignature && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-300 text-sm gap-1.5">
                    <PenTool className="w-6 h-6" />
                    <span>เซ็นชื่อที่นี่</span>
                  </div>
                )}
                <SignatureCanvas
                  width={1000}
                  height={420}
                  initialImage={draftSignature}
                  clearSignal={modalClearSignal}
                  onStrokeEnd={(dataUrl) => setDraftSignature(dataUrl)}
                />
              </div>
            </div>

            <div className="px-5 py-4 bg-white border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setDraftSignature(null);
                  setModalClearSignal((s) => s + 1);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Eraser className="w-4 h-4" />
                <span>ล้างลายเซ็น</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs sm:text-sm font-medium transition cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleConfirmFullscreen}
                  disabled={!draftSignature}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-sm transition cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>ใช้ลายเซ็นนี้</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
