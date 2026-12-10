import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, RefreshCw, X, Check, RotateCcw, AlertTriangle, Settings2, MonitorOff } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  onClose: () => void;
}

type CameraErrorType = 'permission' | 'not-found' | 'in-use' | 'other' | null;

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isLoading, setIsLoading] = useState(true);
  const [errorType, setErrorType] = useState<CameraErrorType>(null);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        stream.removeTrack(track);
      });
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  const startStream = useCallback(async () => {
    setIsLoading(true);
    setErrorType(null);
    
    // Completely stop previous stream first
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorType('other');
      setIsLoading(false);
      toast.error('Your browser does not support camera access');
      return;
    }

    try {
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1080 },
          height: { ideal: 1080 }, // Request square-ish aspect ratio
          aspectRatio: 1
        }
      };

      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
        // Wait for video to be ready
        videoRef.current.onloadedmetadata = () => {
          setIsLoading(false);
        };
      }
    } catch (err: any) {
      console.error('Error accessing camera:', err);
      setIsLoading(false);
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorType('permission');
        toast.error('Camera access denied. Please enable it in browser settings.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorType('not-found');
        toast.error('No camera detected on this device.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setErrorType('in-use');
        toast.error('Camera is already in use by another app.');
      } else {
        setErrorType('other');
        toast.error('Could not access camera. Please try again.');
      }
    }
  }, [facingMode]);

  useEffect(() => {
    startStream();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        // Handle square cropping
        const size = Math.min(video.videoWidth, video.videoHeight);
        const xOffset = (video.videoWidth - size) / 2;
        const yOffset = (video.videoHeight - size) / 2;

        // Output size 600x600 for report cards
        canvas.width = 600;
        canvas.height = 600;

        // If using front camera, we need to flip the canvas context to match the mirrored preview
        if (facingMode === 'user') {
          context.translate(600, 0);
          context.scale(-1, 1);
        }

        context.drawImage(
          video,
          xOffset, yOffset, size, size, // Source
          0, 0, 600, 600 // Destination
        );

        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);
        
        // Stop the camera stream after capture to save resources
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      }
    }
  };

  const retake = () => {
    setCapturedImage(null);
    startStream();
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const confirmPhoto = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      onClose();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-md mx-auto">
      <div className="relative w-full aspect-square bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10 ring-1 ring-slate-200">
        {isLoading && !errorType && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-slate-900 z-10">
            <RefreshCw className="w-10 h-10 animate-spin text-blue-500 mb-4" />
            <p className="text-sm font-medium animate-pulse">Initializing camera...</p>
          </div>
        )}

        {errorType && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-8 text-center bg-slate-900 z-20">
            {errorType === 'permission' ? (
              <>
                <div className="p-4 bg-amber-500/10 rounded-full mb-4">
                  <Settings2 className="w-12 h-12 text-amber-500" />
                </div>
                <h3 className="text-lg font-bold mb-2">Camera Access Denied</h3>
                <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                  We need your permission to use the camera. Please click the camera icon in your browser address bar and select "Allow".
                </p>
              </>
            ) : errorType === 'not-found' ? (
              <>
                <div className="p-4 bg-slate-500/10 rounded-full mb-4">
                  <MonitorOff className="w-12 h-12 text-slate-500" />
                </div>
                <h3 className="text-lg font-bold mb-2">No Camera Found</h3>
                <p className="text-xs text-slate-400 mb-6">We couldn't detect a camera on this device.</p>
              </>
            ) : (
              <>
                <div className="p-4 bg-red-500/10 rounded-full mb-4">
                  <AlertTriangle className="w-12 h-12 text-red-500" />
                </div>
                <h3 className="text-lg font-bold mb-2">Camera Error</h3>
                <p className="text-xs text-slate-400 mb-6">Something went wrong while accessing your camera.</p>
              </>
            )}
            
            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1 bg-white/5 border-white/10 hover:bg-white/10" onClick={onClose}>
                Cancel
              </Button>
              <Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={startStream}>
                Try Again
              </Button>
            </div>
          </div>
        )}

        {!capturedImage ? (
          <div className="w-full h-full bg-black flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transition-transform duration-500 ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />
            
            {/* Face guide overlay */}
            {!isLoading && !errorType && (
              <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none flex items-center justify-center">
                <div className="w-64 h-64 border-2 border-white/50 border-dashed rounded-full" />
              </div>
            )}

            {!isLoading && !errorType && (
              <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-6 px-6 z-30">
                <Button
                  size="icon"
                  variant="secondary"
                  type="button"
                  className="rounded-full w-12 h-12 bg-black/40 hover:bg-black/60 backdrop-blur-md border-white/20 text-white transition-all hover:scale-110"
                  onClick={toggleCamera}
                  title="Switch Camera"
                >
                  <RefreshCw className="w-5 h-5" />
                </Button>
                
                <button
                  type="button"
                  onClick={capturePhoto}
                  className="group relative w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-transparent transition-all active:scale-90"
                >
                  <div className="w-16 h-16 rounded-full bg-white shadow-xl group-hover:bg-blue-50 transition-colors" />
                  <div className="absolute -inset-2 rounded-full border border-white/30 animate-pulse" />
                </button>

                <Button
                  size="icon"
                  variant="secondary"
                  type="button"
                  className="rounded-full w-12 h-12 bg-black/40 hover:bg-black/60 backdrop-blur-md border-white/20 text-white transition-all hover:scale-110"
                  onClick={onClose}
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-full relative">
            <img src={capturedImage} alt="Captured" className="w-full h-full object-cover" />
            <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-4 px-8 z-30">
              <Button
                variant="secondary"
                type="button"
                className="flex-1 h-12 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md border-white/20 text-white font-semibold"
                onClick={retake}
              >
                <RotateCcw className="w-4 h-4 mr-2" /> Retake
              </Button>
              <Button
                type="button"
                className="flex-1 h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xl font-semibold"
                onClick={confirmPhoto}
              >
                <Check className="w-4 h-4 mr-2" /> Use Photo
              </Button>
            </div>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>
      
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-700">
          {!capturedImage ? 'Take Student Photo' : 'Confirm Selection'}
        </p>
        <p className="text-[11px] text-slate-400 mt-1">
          {!capturedImage 
            ? 'Ensure student face is well-lit and centered in the frame' 
            : 'Make sure the photo is clear and the student is recognizable'}
        </p>
      </div>
    </div>
  );
};