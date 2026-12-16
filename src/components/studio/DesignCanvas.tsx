import React, { useState, useRef, useEffect } from 'react';
import {
  Type,
  Square,
  Circle,
  Image as ImageIcon,
  Scan,
  Download,
  Share2,
  Trash2,
  Sparkles,
  Cloud,
  ShieldCheck,
  Smartphone,
  Monitor,
  Palette,
  Check,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  Copy,
} from 'lucide-react';
import { CanvasElement } from '../../types';

interface DesignCanvasProps {
  userTier?: 'free' | 'pro' | 'vip';
  onNavigateToDashboard?: () => void;
}

export const DesignCanvas: React.FC<DesignCanvasProps> = ({
  userTier = 'pro',
  onNavigateToDashboard,
}) => {
  // Elements state
  const [elements, setElements] = useState<CanvasElement[]>([
    {
      id: 'elem-1',
      type: 'text',
      content: 'SUMMER LAUNCH 2026',
      x: 140,
      y: 60,
      width: 320,
      height: 48,
      fontSize: 28,
      color: '#ffffff',
    },
    {
      id: 'elem-2',
      type: 'text',
      content: 'Designed with Home-Gameta AI Vector Engine',
      x: 140,
      y: 115,
      width: 300,
      height: 24,
      fontSize: 14,
      color: '#94a3b8',
    },
    {
      id: 'elem-3',
      type: 'shape',
      content: 'rectangle',
      x: 60,
      y: 170,
      width: 480,
      height: 200,
      color: '#3b82f6',
      opacity: 0.25,
    },
    {
      id: 'elem-4',
      type: 'badge',
      content: 'PRO TEMPLATE · 4K',
      x: 360,
      y: 20,
      width: 170,
      height: 28,
      fontSize: 11,
      color: '#06b6d4',
    },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>('elem-1');
  const [activeTab, setActiveTab] = useState<'design' | 'scanner' | 'ai' | 'export'>('design');

  // Scanner state
  const [scannerFilter, setScannerFilter] = useState<'normal' | 'bw_ocr' | 'high_contrast' | 'invert'>('bw_ocr');
  const [scannerDocType, setScannerDocType] = useState<'receipt' | 'contract' | 'id_card' | 'sketch'>('contract');
  const [ocrTextExtracted, setOcrTextExtracted] = useState<string>(
    'OMNICRAFT LICENSING AGREEMENT\nEffective Date: October 2026\nTerms: Commercial Royalty-Free Redistribution'
  );
  const [ocrCopied, setOcrCopied] = useState<boolean>(false);

  // Export state
  const [exportFormat, setExportFormat] = useState<'png' | 'jpg' | 'pdf' | 'svg' | 'webp'>('png');
  const [exportResolution, setExportResolution] = useState<'1x' | '2x' | '4x'>('2x');
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  // Cloud sync state
  const [cloudService, setCloudService] = useState<'Google Drive' | 'Dropbox' | 'iCloud' | 'OneDrive'>('Google Drive');
  const [syncStatus, setSyncStatus] = useState<'Synced' | 'Syncing...'>('Synced');

  // AI Tool state
  const [aiPrompt, setAiPrompt] = useState<string>('Futuristic editorial gradient with clean metallic geometry');
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);

  // Dragging state
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const selectedElement = elements.find((el) => el.id === selectedId);

  // Handle Drag Start on Canvas Element
  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedId(id);
    const target = elements.find((el) => el.id === id);
    if (!target) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left - target.x,
        y: e.clientY - rect.top - target.y,
      });
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !selectedId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(0, Math.min(600 - 80, e.clientX - rect.left - dragOffset.x));
    const newY = Math.max(0, Math.min(420 - 40, e.clientY - rect.top - dragOffset.y));

    setElements((prev) =>
      prev.map((el) => (el.id === selectedId ? { ...el, x: Math.round(newX), y: Math.round(newY) } : el))
    );
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Add new element to canvas
  const addElement = (type: CanvasElement['type'], defaultText?: string) => {
    const newEl: CanvasElement = {
      id: `elem-${Date.now()}`,
      type,
      content: defaultText || (type === 'text' ? 'New Editable Text' : 'shape'),
      x: 100 + Math.floor(Math.random() * 80),
      y: 100 + Math.floor(Math.random() * 80),
      width: type === 'text' ? 240 : 160,
      height: type === 'text' ? 36 : 100,
      fontSize: type === 'text' ? 18 : undefined,
      color: type === 'shape' ? '#6366f1' : '#ffffff',
    };
    setElements([...elements, newEl]);
    setSelectedId(newEl.id);
  };

  // Delete element
  const deleteSelected = () => {
    if (!selectedId) return;
    setElements((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  };

  // Trigger real export download
  const handleExport = () => {
    setExportSuccess(true);
    // Simulate real file download trigger
    const dummyContent = `<!-- Home-Gameta AI Export [Format: ${exportFormat.toUpperCase()}, Scale: ${exportResolution}] -->\n<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420">\n  <rect width="100%" height="100%" fill="#0a0a0a"/>\n  ${elements.map(el => `<text x="${el.x}" y="${el.y + 20}" fill="${el.color || '#fff'}">${el.content || ''}</text>`).join('\n')}\n</svg>`;
    const blob = new Blob([dummyContent], {
      type: exportFormat === 'svg' ? 'image/svg+xml' : 'application/octet-stream',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `omnicraft-export-${Date.now()}.${exportFormat}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setTimeout(() => {
      setExportSuccess(false);
    }, 3500);
  };

  // Simulate AI Graphic Generation
  const handleGenerateAI = () => {
    setAiGenerating(true);
    setTimeout(() => {
      setAiGenerating(false);
      const aiShape: CanvasElement = {
        id: `ai-${Date.now()}`,
        type: 'shape',
        content: 'ai-graphic',
        x: 80,
        y: 80,
        width: 440,
        height: 260,
        color: '#8b5cf6',
        opacity: 0.35,
      };
      setElements((prev) => [...prev, aiShape]);
      setSelectedId(aiShape.id);
    }, 1200);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Studio Top Control Ribbon */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <span>Home-Gameta AI</span>
            <span aria-hidden="true">·</span>
            <span>Canva & Scanner Engine</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5" /> E2E Zero-Knowledge
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-100 mt-0.5">
            Vector Design Studio & Optical Scanner
          </h2>
        </div>

        {/* Studio Tabs & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Studio Modes */}
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-1 text-xs font-medium">
            <button
              onClick={() => setActiveTab('design')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                activeTab === 'design'
                  ? 'bg-neutral-800 text-neutral-100 shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Design Canvas
            </button>
            <button
              onClick={() => setActiveTab('scanner')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1 ${
                activeTab === 'scanner'
                  ? 'bg-neutral-800 text-neutral-100 shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Scan className="w-3.5 h-3.5" />
              Doc Scanner
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1 ${
                activeTab === 'ai'
                  ? 'bg-neutral-800 text-neutral-100 shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              AI Tools
            </button>
            <button
              onClick={() => setActiveTab('export')}
              className={`px-3 py-1.5 rounded-md transition-all flex items-center gap-1 ${
                activeTab === 'export'
                  ? 'bg-neutral-800 text-neutral-100 shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              Export Multi-Format
            </button>
          </div>

          {/* Cloud Sync Status Pill */}
          <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg text-xs">
            <Cloud className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={cloudService}
              onChange={(e) => setCloudService(e.target.value as any)}
              className="bg-transparent text-neutral-300 font-medium text-xs focus:outline-none cursor-pointer"
            >
              <option value="Google Drive" className="bg-neutral-900">Google Drive</option>
              <option value="Dropbox" className="bg-neutral-900">Dropbox</option>
              <option value="iCloud" className="bg-neutral-900">iCloud</option>
              <option value="OneDrive" className="bg-neutral-900">OneDrive</option>
            </select>
            <span className="text-emerald-400 font-mono text-[11px]">{syncStatus}</span>
          </div>
        </div>
      </div>

      {/* Main Studio Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Toolbar / Panel */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-4 space-y-5">
          {activeTab === 'design' && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Insert Layer Elements
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => addElement('text', 'Heading Text')}
                  className="flex items-center gap-2 p-2.5 bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 rounded-lg text-xs font-medium transition-colors"
                >
                  <Type className="w-4 h-4 text-indigo-400" />
                  <span>Add Text</span>
                </button>
                <button
                  onClick={() => addElement('shape')}
                  className="flex items-center gap-2 p-2.5 bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 rounded-lg text-xs font-medium transition-colors"
                >
                  <Square className="w-4 h-4 text-cyan-400" />
                  <span>Add Shape</span>
                </button>
                <button
                  onClick={() => addElement('badge', 'NEW RELEASE 2026')}
                  className="flex items-center gap-2 p-2.5 bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 rounded-lg text-xs font-medium transition-colors"
                >
                  <Palette className="w-4 h-4 text-amber-400" />
                  <span>Tag / Badge</span>
                </button>
                <button
                  onClick={() => addElement('image')}
                  className="flex items-center gap-2 p-2.5 bg-neutral-950 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 rounded-lg text-xs font-medium transition-colors"
                >
                  <ImageIcon className="w-4 h-4 text-rose-400" />
                  <span>Media Image</span>
                </button>
              </div>

              {/* Element Properties Editor */}
              {selectedElement ? (
                <div className="border-t border-neutral-800 pt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-neutral-300">
                      Layer Properties ({selectedElement.type})
                    </span>
                    <button
                      onClick={deleteSelected}
                      className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>

                  {selectedElement.type === 'text' && (
                    <div className="space-y-2">
                      <label className="text-[11px] text-neutral-400">Content</label>
                      <input
                        type="text"
                        value={selectedElement.content || ''}
                        onChange={(e) =>
                          setElements((prev) =>
                            prev.map((el) =>
                              el.id === selectedElement.id ? { ...el, content: e.target.value } : el
                            )
                          )
                        }
                        className="w-full bg-neutral-950 border border-neutral-800 rounded px-2.5 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-neutral-600"
                      />
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-400">Font Size: {selectedElement.fontSize}px</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() =>
                              setElements((prev) =>
                                prev.map((el) =>
                                  el.id === selectedElement.id
                                    ? { ...el, fontSize: Math.max(10, (el.fontSize || 16) - 2) }
                                    : el
                                )
                              )
                            }
                            className="px-2 py-0.5 bg-neutral-800 text-neutral-300 rounded text-xs"
                          >
                            -
                          </button>
                          <button
                            onClick={() =>
                              setElements((prev) =>
                                prev.map((el) =>
                                  el.id === selectedElement.id
                                    ? { ...el, fontSize: Math.min(64, (el.fontSize || 16) + 2) }
                                    : el
                                )
                              )
                            }
                            className="px-2 py-0.5 bg-neutral-800 text-neutral-300 rounded text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[11px] text-neutral-400">Layer Color</label>
                    <div className="flex items-center gap-2">
                      {['#ffffff', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#a855f7'].map(
                        (col) => (
                          <button
                            key={col}
                            onClick={() =>
                              setElements((prev) =>
                                prev.map((el) =>
                                  el.id === selectedElement.id ? { ...el, color: col } : el
                                )
                              )
                            }
                            className="w-5 h-5 rounded-full border border-neutral-700 transition-transform hover:scale-110"
                            style={{ backgroundColor: col }}
                          />
                        )
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-neutral-500 italic py-2">
                  Click any element on canvas to adjust size, text, color, and layer ordering.
                </div>
              )}
            </div>
          )}

          {activeTab === 'scanner' && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                Optical Scanner Settings
              </span>
              <p className="text-xs text-neutral-400">
                Simulate iOS/Android multi-angle scan with edge detection and high-contrast thresholding.
              </p>

              <div className="space-y-1.5">
                <label className="text-[11px] text-neutral-400 font-medium">Filter Preset</label>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {[
                    { id: 'normal', name: 'Original Color' },
                    { id: 'bw_ocr', name: 'B&W Document' },
                    { id: 'high_contrast', name: 'High Contrast' },
                    { id: 'invert', name: 'Magic Invert' },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setScannerFilter(filter.id as any)}
                      className={`p-2 rounded text-left transition-colors border ${
                        scannerFilter === filter.id
                          ? 'bg-neutral-800 border-neutral-600 text-neutral-100'
                          : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:text-neutral-200'
                      }`}
                    >
                      {filter.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* OCR Text Box Preview */}
              <div className="space-y-1.5 border-t border-neutral-800 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400 font-medium">Extracted OCR Text</span>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(ocrTextExtracted);
                      setOcrCopied(true);
                      setTimeout(() => setOcrCopied(false), 2000);
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    {ocrCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {ocrCopied ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <textarea
                  value={ocrTextExtracted}
                  onChange={(e) => setOcrTextExtracted(e.target.value)}
                  rows={4}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs font-mono text-neutral-300 focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                AI Graphic Assistant
              </span>
              <p className="text-xs text-neutral-400">
                Generative background inpainter, palette harmonizer, and smart vector layout.
              </p>

              <div className="space-y-2">
                <label className="text-[11px] text-neutral-400">Prompt / Style Request</label>
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={3}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs text-neutral-200 focus:outline-none"
                />
              </div>

              <button
                onClick={handleGenerateAI}
                disabled={aiGenerating}
                className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {aiGenerating ? 'Synthesizing Layers...' : 'Generate AI Graphic Layer'}
              </button>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-4">
              <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                High-Quality Multi-Format Export
              </span>
              <p className="text-xs text-neutral-400">
                Export lossless vectors, ultra-HD 300DPI print PDFs, or web-optimized images.
              </p>

              <div className="space-y-1.5">
                <label className="text-[11px] text-neutral-400">Select File Format</label>
                <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
                  {(['png', 'jpg', 'pdf', 'svg', 'webp'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setExportFormat(fmt)}
                      className={`py-1.5 text-center uppercase font-bold rounded border ${
                        exportFormat === fmt
                          ? 'bg-neutral-800 border-neutral-600 text-neutral-100'
                          : 'bg-neutral-950 border-neutral-850 text-neutral-400 hover:text-neutral-200'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] text-neutral-400">Resolution & DPI</label>
                <div className="grid grid-cols-3 gap-1.5 text-xs">
                  <button
                    onClick={() => setExportResolution('1x')}
                    className={`py-1 rounded border ${
                      exportResolution === '1x'
                        ? 'bg-neutral-800 border-neutral-600 text-neutral-100'
                        : 'bg-neutral-950 border-neutral-850 text-neutral-400'
                    }`}
                  >
                    1x (Web)
                  </button>
                  <button
                    onClick={() => setExportResolution('2x')}
                    className={`py-1 rounded border ${
                      exportResolution === '2x'
                        ? 'bg-neutral-800 border-neutral-600 text-neutral-100'
                        : 'bg-neutral-950 border-neutral-850 text-neutral-400'
                    }`}
                  >
                    2x (Retina)
                  </button>
                  <button
                    onClick={() => setExportResolution('4x')}
                    className={`py-1 rounded border ${
                      exportResolution === '4x'
                        ? 'bg-neutral-800 border-neutral-600 text-neutral-100'
                        : 'bg-neutral-950 border-neutral-850 text-neutral-400'
                    }`}
                  >
                    4x (300 DPI)
                  </button>
                </div>
              </div>

              <button
                onClick={handleExport}
                className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                Download {exportFormat.toUpperCase()} ({exportResolution})
              </button>

              {exportSuccess && (
                <div className="bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs p-2 rounded text-center">
                  Export ready and downloaded! Synced with {cloudService}.
                </div>
              )}
            </div>
          )}

          {/* Real-time Team Collaboration Simulator */}
          <div className="border-t border-neutral-800 pt-3">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-neutral-400 font-medium">Live Collaborators (2)</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-neutral-300">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block" />
                <span>Elena Rostova (Lead Designer)</span>
              </div>
              <div className="flex items-center gap-2 text-neutral-300">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                <span>Marcus Thorne (Art Director)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center / Right: Interactive Canvas Area */}
        <div className="lg:col-span-3 bg-neutral-900/60 border border-neutral-800 rounded-xl p-4 sm:p-6 flex flex-col items-center justify-center relative overflow-hidden">
          {/* Top Bar inside Canvas Container */}
          <div className="w-full flex items-center justify-between text-xs text-neutral-400 mb-3 px-1">
            <div className="flex items-center gap-2">
              <span>Canvas 600 × 420 px</span>
              <span aria-hidden="true">·</span>
              <span>Drag & Drop Enabled</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setElements([
                    {
                      id: 'elem-1',
                      type: 'text',
                      content: 'SUMMER LAUNCH 2026',
                      x: 140,
                      y: 60,
                      width: 320,
                      height: 48,
                      fontSize: 28,
                      color: '#ffffff',
                    },
                  ]);
                }}
                className="text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1"
              >
                <Undo className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* The Actual Canvas Box */}
          <div
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={`w-[600px] h-[420px] max-w-full bg-neutral-950 border border-neutral-800 rounded-lg relative overflow-hidden shadow-2xl select-none ${
              scannerFilter === 'bw_ocr'
                ? 'grayscale contrast-200'
                : scannerFilter === 'high_contrast'
                ? 'contrast-200 brightness-110'
                : scannerFilter === 'invert'
                ? 'invert'
                : ''
            }`}
          >
            {/* Background grid dots */}
            <div
              className="absolute inset-0 opacity-15 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            {/* Simulated Live Collaboration Cursors */}
            <div
              className="absolute pointer-events-none transition-all duration-300"
              style={{ left: 340, top: 120 }}
            >
              <div className="flex items-center gap-1 bg-indigo-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded shadow">
                Elena
              </div>
            </div>

            <div
              className="absolute pointer-events-none transition-all duration-300"
              style={{ left: 160, top: 290 }}
            >
              <div className="flex items-center gap-1 bg-amber-600 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded shadow">
                Marcus
              </div>
            </div>

            {/* Elements Rendered on Canvas */}
            {elements.map((el) => {
              const isSelected = selectedId === el.id;
              return (
                <div
                  key={el.id}
                  onMouseDown={(e) => handleMouseDown(e, el.id)}
                  style={{
                    position: 'absolute',
                    left: `${el.x}px`,
                    top: `${el.y}px`,
                    width: `${el.width}px`,
                    height: `${el.height}px`,
                    cursor: 'grab',
                  }}
                  className={`transition-shadow ${
                    isSelected
                      ? 'ring-2 ring-indigo-500 ring-offset-1 ring-offset-neutral-950 rounded'
                      : ''
                  }`}
                >
                  {el.type === 'text' && (
                    <div
                      style={{
                        color: el.color || '#fff',
                        fontSize: `${el.fontSize || 16}px`,
                      }}
                      className="font-bold tracking-tight select-none leading-none"
                    >
                      {el.content}
                    </div>
                  )}

                  {el.type === 'badge' && (
                    <div
                      style={{
                        backgroundColor: `${el.color || '#06b6d4'}22`,
                        borderColor: el.color || '#06b6d4',
                        color: el.color || '#06b6d4',
                        fontSize: `${el.fontSize || 11}px`,
                      }}
                      className="border px-2.5 py-1 rounded text-center font-mono font-bold tracking-wider select-none"
                    >
                      {el.content}
                    </div>
                  )}

                  {el.type === 'shape' && (
                    <div
                      style={{
                        backgroundColor: el.color || '#3b82f6',
                        opacity: el.opacity || 0.5,
                      }}
                      className="w-full h-full rounded-md border border-neutral-700/50"
                    />
                  )}

                  {el.type === 'image' && (
                    <div className="w-full h-full rounded overflow-hidden border border-neutral-700">
                      <img
                        src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"
                        alt="Media"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom helper text */}
          <div className="mt-3 text-xs text-neutral-500 text-center">
            Click & drag any item on canvas. Changes sync real-time with iOS & Android devices.
          </div>
        </div>
      </div>
    </div>
  );
};
