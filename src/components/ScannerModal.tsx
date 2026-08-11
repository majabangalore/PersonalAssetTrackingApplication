import React, { useState, useRef } from 'react';
import { 
  Scan, 
  Upload, 
  Camera, 
  X, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  FileText,
  RefreshCw
} from 'lucide-react';
import { BillScanResult } from '../types';

interface ScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBillScanned: (result: BillScanResult, imageBase64: string) => void;
}

export const ScannerModal: React.FC<ScannerModalProps> = ({
  isOpen,
  onClose,
  onBillScanned,
}) => {
  const [activeMode, setActiveMode] = useState<'upload' | 'camera'>('upload');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  if (!isOpen) return null;

  // Handle File Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setPreviewImage(base64);
      setScanError(null);
    };
    reader.readAsDataURL(file);
  };

  // Start Camera Stream
  const startCamera = async () => {
    setActiveMode('camera');
    setScanError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setScanError('Could not access camera. Please check camera permissions or upload an image.');
    }
  };

  // Stop Camera Stream
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Capture Photo from Camera
  const captureCameraPhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setPreviewImage(dataUrl);
      stopCamera();
    }
  };

  // Trigger Gemini AI API Scan
  const handleScanWithGemini = async () => {
    if (!previewImage) return;

    setIsScanning(true);
    setScanError(null);

    try {
      const response = await fetch('/api/scan-bill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewImage,
          mimeType: 'image/jpeg',
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to scan gold bill');
      }

      // Success! Pass extracted data to parent callback
      onBillScanned(result.data as BillScanResult, previewImage);
      stopCamera();
      onClose();
    } catch (err: any) {
      console.error('AI Scan Error:', err);
      setScanError(err.message || 'Error parsing bill image. You can still enter details manually.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleModalClose = () => {
    stopCamera();
    setPreviewImage(null);
    setScanError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative space-y-5">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              <Scan className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <span>AI Gold Bill &amp; Receipt OCR Scanner</span>
                <Sparkles className="w-4 h-4 text-amber-600" />
              </h2>
              <p className="text-xs text-slate-500">
                Upload or capture invoice photo. Gemini AI will extract weight, purity, rate &amp; jeweler details.
              </p>
            </div>
          </div>

          <button
            onClick={handleModalClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Mode Selector */}
        <div className="flex items-center justify-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => {
              stopCamera();
              setActiveMode('upload');
            }}
            className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeMode === 'upload'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Invoice Image</span>
          </button>

          <button
            onClick={startCamera}
            className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
              activeMode === 'camera'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Live Camera Scan</span>
          </button>
        </div>

        {/* Upload / Camera Canvas Box */}
        <div className="relative rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 p-4 min-h-[260px] flex flex-col items-center justify-center text-center overflow-hidden">
          
          {/* Hidden Canvas element for screenshotting */}
          <canvas ref={canvasRef} className="hidden"></canvas>

          {/* Mode 1: Camera Live Video */}
          {activeMode === 'camera' && !previewImage && (
            <div className="w-full space-y-3">
              <div className="relative w-full aspect-video bg-slate-900 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                ></video>

                {/* Laser Overlay Guide */}
                <div className="absolute inset-4 border-2 border-amber-500/50 rounded-lg pointer-events-none flex items-center justify-center">
                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-pulse"></div>
                </div>
              </div>

              <button
                onClick={captureCameraPhoto}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Capture Receipt Snapshot</span>
              </button>
            </div>
          )}

          {/* Mode 2: Preview Captured / Uploaded Image */}
          {previewImage ? (
            <div className="w-full space-y-3">
              <div className="relative max-h-60 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img
                  src={previewImage}
                  alt="Bill Preview"
                  className="w-full object-contain max-h-56 mx-auto"
                />
                
                {isScanning && (
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center p-4 space-y-2">
                    <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                    <p className="text-xs font-bold text-slate-900">AI Extracting Bill Details...</p>
                    <p className="text-[10px] text-slate-500">Parsing Jeweler Name, Weight in Grams, Karat, Rates &amp; Taxes</p>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setPreviewImage(null);
                    if (activeMode === 'camera') startCamera();
                  }}
                  disabled={isScanning}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium flex items-center space-x-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retake / Change Photo</span>
                </button>

                <button
                  onClick={handleScanWithGemini}
                  disabled={isScanning}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs shadow-xs flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isScanning ? 'Extracting with Gemini...' : 'Analyze & Extract Details'}</span>
                </button>
              </div>
            </div>
          ) : activeMode === 'upload' ? (
            
            /* File Drag & Drop Prompt */
            <label className="cursor-pointer space-y-3 p-6 w-full flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  Click to upload or drag &amp; drop purchase bill
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Supports JPG, PNG, WEBP invoices &amp; photo receipts
                </p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          ) : null}

        </div>

        {/* Error Notification */}
        {scanError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2 text-rose-700 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
            <span>{scanError}</span>
          </div>
        )}

        {/* Feature Highlights Footer */}
        <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-500 pt-2 border-t border-slate-100 text-center">
          <div>⚡ Auto-extracts Grammage</div>
          <div>💎 Identifies 22K/24K Purity</div>
          <div>🧾 Stores Retained Tax Bill</div>
        </div>

      </div>
    </div>
  );
};
