import React, { useRef, useState, useCallback } from 'react';
import { Camera, Upload, X, RefreshCw } from 'lucide-react';

interface CameraViewProps {
  onCapture: (imageData: string) => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      setStreamError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
      }
    } catch (err) {
      console.error("Camera error:", err);
      setStreamError("カメラにアクセスできませんでした。写真のアップロードを試してください。");
    }
  };

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
    }
  }, []);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        stopCamera();
        onCapture(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onCapture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Cleanup on unmount
  React.useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-slate-900 rounded-3xl overflow-hidden relative text-white">
      {isStreaming ? (
        <>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="absolute inset-0 w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          
          <div className="absolute bottom-8 flex gap-6 z-10">
            <button 
              onClick={stopCamera} 
              className="p-4 bg-slate-800/80 rounded-full text-white hover:bg-slate-700 transition-colors"
            >
              <X size={24} />
            </button>
            <button 
              onClick={capturePhoto} 
              className="p-5 bg-emerald-500 rounded-full text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 transition-transform active:scale-95"
            >
              <Camera size={32} />
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center p-6 space-y-8 text-center">
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-white">マヨレシ</h2>
            <p className="text-slate-400">冷蔵庫を撮って、最高のマヨレシピを。</p>
          </div>
          
          <div className="w-full max-w-xs space-y-4">
            <button 
              onClick={startCamera}
              className="w-full flex items-center justify-center gap-3 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-emerald-900/20"
            >
              <Camera size={20} />
              カメラを起動
            </button>
            
            <div className="relative">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <button className="w-full flex items-center justify-center gap-3 py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-medium transition-all border border-slate-700">
                <Upload size={20} />
                写真をアップロード
              </button>
            </div>
          </div>

          {streamError && (
            <p className="text-red-400 text-sm max-w-xs bg-red-900/20 p-3 rounded-lg border border-red-900/50">
              {streamError}
            </p>
          )}
        </div>
      )}
    </div>
  );
};