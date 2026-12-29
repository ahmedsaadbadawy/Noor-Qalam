import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Icon } from './Icon';
import { playSound } from '../utils/sound';

interface ProgressModalProps {
  onClose: () => void;
}

export const ProgressModal: React.FC<ProgressModalProps> = ({ onClose }) => {
  const {
    lang,
    globalXp,
    desertBest,
    alMizanProgress,
    noorWordsProgress,
    qalamDesigns,
    qalamTraces,
    rahmaniProgress,
    exportStateJson,
    importStateJson,
    resetAllProgress,
  } = useApp();
  const isAr = lang === 'ar';

  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const mizanStars = Object.values(alMizanProgress.stars).reduce((a, b) => a + b, 0);
  const wordsStars = Object.values(noorWordsProgress.stars).reduce((a, b) => a + b, 0);

  const handleDownload = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-qalam-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    playSound('save');
    setStatus({
      kind: 'ok',
      msg: isAr ? 'تم تنزيل نسخة احتياطية من تقدمك.' : 'Backup file downloaded successfully.',
    });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importStateJson(String(reader.result || ''));
      if (res.ok) {
        playSound('success');
        setStatus({
          kind: 'ok',
          msg: isAr ? 'تمت استعادة البيانات بنجاح!' : 'Progress restored from backup!',
        });
      } else {
        playSound('error');
        setStatus({
          kind: 'err',
          msg: isAr ? 'ملف النسخة الاحتياطية غير صالح.' : res.error || 'Invalid backup file.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    resetAllProgress();
    setConfirmReset(false);
    playSound('click');
    setStatus({
      kind: 'ok',
      msg: isAr ? 'تم مسح التقدم المحلي والبدء من جديد.' : 'All local progress has been reset.',
    });
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop bg-white rounded-2xl border border-accent/60 max-w-lg w-full p-6 space-y-5 shadow-2xl text-light-on-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant/60 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-light-primary text-accent flex items-center justify-center">
              <Icon name="settings" size={18} />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-light-primary leading-none">
                {isAr ? 'إدارة البيانات والتقدم' : 'Progress & Data Backup'}
              </h2>
              <p className="text-xs text-light-on-surface-variant mt-0.5">
                {isAr ? 'جميع بياناتك محفوظة محلياً في المتصفح.' : 'Stored safely inside your browser.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-lg hover:bg-light-surface-container flex items-center justify-center cursor-pointer"
            aria-label={isAr ? 'إغلاق' : 'Close'}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Summary Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-3">
            <div className="font-mono font-bold text-lg text-light-primary tabular-nums">
              {globalXp.toLocaleString()}
            </div>
            <div className="text-[11px] text-light-on-surface-variant">
              {isAr ? 'مجموع النقاط' : 'Global XP'}
            </div>
          </div>
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-3">
            <div className="font-mono font-bold text-lg text-light-primary tabular-nums">
              {desertBest.toLocaleString()}
            </div>
            <div className="text-[11px] text-light-on-surface-variant">
              {isAr ? 'عدّاء الصحراء' : 'Desert Best'}
            </div>
          </div>
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-3">
            <div className="font-mono font-bold text-lg text-light-primary tabular-nums">
              {wordsStars} ★
            </div>
            <div className="text-[11px] text-light-on-surface-variant">
              {isAr ? 'كلمات النور' : 'Noor Words'}
            </div>
          </div>
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-3">
            <div className="font-mono font-bold text-lg text-light-primary tabular-nums">
              {qalamDesigns.length + qalamTraces.length}
            </div>
            <div className="text-[11px] text-light-on-surface-variant">
              {isAr ? 'لوحات وتمارين قلم' : 'Qalam Works'}
            </div>
          </div>
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-3">
            <div className="font-mono font-bold text-lg text-light-primary tabular-nums">
              {rahmaniProgress.completed.length} / 6
            </div>
            <div className="text-[11px] text-light-on-surface-variant">
              {isAr ? 'رحلات رحّماني' : 'Rahmani Charts'}
            </div>
          </div>
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 p-3">
            <div className="font-mono font-bold text-lg text-light-primary tabular-nums">
              {mizanStars} / 24 ★
            </div>
            <div className="text-[11px] text-light-on-surface-variant">
              {isAr ? 'الميزان' : 'Al-Mizan'}
            </div>
          </div>
        </div>

        {status && (
          <div
            className={`rounded-xl px-4 py-2.5 text-xs font-bold flex items-center gap-2 ${
              status.kind === 'ok'
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-red-50 text-red-900 border border-red-200'
            }`}
          >
            <Icon name={status.kind === 'ok' ? 'check_circle' : 'error'} size={16} />
            <span>{status.msg}</span>
          </div>
        )}

        {/* Export / Import Actions */}
        <div className="grid sm:grid-cols-2 gap-3">
          <button
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-light-primary hover:bg-light-primary-container text-white font-bold text-xs cursor-pointer transition-colors"
          >
            <Icon name="download" size={16} />
            {isAr ? 'تصدير نسخة احتياطية' : 'Export JSON Backup'}
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-light-surface-container hover:bg-light-surface-container-high border border-light-outline-variant text-light-primary font-bold text-xs cursor-pointer transition-colors"
          >
            <Icon name="upload" size={16} />
            {isAr ? 'استعادة نسخة احتياطية' : 'Import JSON Backup'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {/* Reset Danger Zone */}
        <div className="pt-3 border-t border-light-outline-variant/60 flex items-center justify-between gap-3">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="text-xs font-semibold text-light-error hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <Icon name="delete" size={15} />
              {isAr ? 'إعادة ضبط جميع البيانات' : 'Reset All Local Progress'}
            </button>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-light-error">
                {isAr ? 'هل أنت متأكد؟' : 'Confirm full reset?'}
              </span>
              <button
                onClick={handleReset}
                className="px-3 py-1.5 rounded-lg bg-light-error text-white text-xs font-bold cursor-pointer"
              >
                {isAr ? 'نعم، امسح' : 'Yes, Reset'}
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-light-surface-container text-xs font-semibold cursor-pointer"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-light-surface-container hover:bg-light-surface-container-high text-xs font-bold cursor-pointer"
          >
            {isAr ? 'إغلاق' : 'Done'}
          </button>
        </div>
      </div>
    </div>
  );
};
