import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import mainDartCode from '../../flutter_app/lib/main.dart?raw';
import mockDataCode from '../../flutter_app/lib/mock_data.dart?raw';
import controllersCode from '../../flutter_app/lib/state/app_controllers.dart?raw';
import homeScreenCode from '../../flutter_app/lib/screens/home_screen.dart?raw';
import {
  ANDROID_IOS_STEPS,
  PRODUCTION_ROADMAP,
  PUBSPEC_YAML_CODE,
} from '../data/flutterArtifacts';

interface FlutterCodeModalProps {
  accentColor: string;
  surfaceStyle: React.CSSProperties;
  onClose: () => void;
}

type CodeTab =
  | 'main.dart'
  | 'mock_data.dart'
  | 'app_controllers.dart'
  | 'home_screen.dart'
  | 'pubspec.yaml'
  | 'setup';

export function FlutterCodeModal({
  accentColor,
  surfaceStyle,
  onClose,
}: FlutterCodeModalProps) {
  const [activeTab, setActiveTab] = useState<CodeTab>('main.dart');
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const currentSnippet =
    activeTab === 'main.dart'
      ? mainDartCode
      : activeTab === 'mock_data.dart'
        ? mockDataCode
        : activeTab === 'app_controllers.dart'
          ? controllersCode
          : activeTab === 'home_screen.dart'
            ? homeScreenCode
            : activeTab === 'pubspec.yaml'
              ? PUBSPEC_YAML_CODE
              : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="flutter-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <div
        style={surfaceStyle}
        className="w-full max-w-4xl max-h-[88vh] rounded-3xl flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-6 py-4 border-b border-current/10 flex items-center justify-between gap-4">
          <div>
            <h2 id="flutter-modal-title" className="text-lg font-bold">
              Flutter Modular Source &amp; Deployment Guide
            </h2>
            <p className="text-xs opacity-70">
              lib/main.dart, lib/mock_data.dart, lib/state/, lib/screens/, lib/widgets/, and
              pubspec.yaml.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Flutter code modal"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-current/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-current/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                'main.dart',
                'mock_data.dart',
                'app_controllers.dart',
                'home_screen.dart',
                'pubspec.yaml',
                'setup',
              ] as const
            ).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className="min-h-[38px] px-3 rounded-lg text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: activeTab === tab ? accentColor : 'transparent',
                  color: activeTab === tab ? '#111116' : undefined,
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: activeTab === tab ? accentColor : 'rgba(128,128,128,0.25)',
                }}
              >
                {tab === 'setup' ? 'Setup & Roadmap' : tab}
              </button>
            ))}
          </div>

          {currentSnippet && (
            <button
              type="button"
              onClick={() => handleCopy(currentSnippet)}
              className="min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: `${accentColor}22`,
                color: accentColor,
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : `Copy ${activeTab}`}</span>
            </button>
          )}
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {activeTab === 'setup' ? (
            <div className="space-y-6 text-sm">
              <div className="space-y-3">
                <h3 className="text-base font-bold">Run on Android &amp; iOS</h3>
                {ANDROID_IOS_STEPS.map((step) => (
                  <div key={step.title} className="p-4 rounded-2xl border border-current/10 space-y-1.5">
                    <p className="font-semibold">{step.title}</p>
                    <p className="opacity-80 text-xs leading-relaxed">{step.detail}</p>
                    {step.command && (
                      <pre className="mt-2 p-2.5 rounded-lg bg-black/30 font-mono text-xs overflow-x-auto">
                        {step.command}
                      </pre>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-bold">Production Replacement Checklist</h3>
                {PRODUCTION_ROADMAP.map((item) => (
                  <div key={item.area} className="p-4 rounded-2xl border border-current/10 space-y-1">
                    <p className="font-semibold">{item.area}</p>
                    <p className="opacity-80 text-xs leading-relaxed">{item.change}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <pre className="p-4 rounded-2xl bg-black/35 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre">
              {currentSnippet}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
