import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
          compact
            ? 'px-3 py-2 text-xs bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
            : 'px-4 py-2 text-sm bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{isInstallable ? 'Install App' : 'Get Android App'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="install-guide-title" className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {isIOS ? 'Install on iPhone or iPad' : 'Install Mausam on Android'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Works offline with cached forecasts & home screen launch
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install instructions"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5">01</span>
                  <span>Open this app in Safari and tap the <strong>Share</strong> icon in the toolbar.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5">02</span>
                  <span>Scroll down and select <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</span>
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5">01</span>
                  <span>Open the app directly in <strong>Google Chrome</strong> on your Android phone (outside preview frame).</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5">02</span>
                  <span>Tap the <strong>⋮ Menu</strong> in the top-right corner and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 mt-0.5">03</span>
                  <span>Launch <strong>Mausam</strong> from your Android app drawer with full-screen standalone navigation.</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 font-medium text-sm hover:opacity-90 transition-opacity"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
