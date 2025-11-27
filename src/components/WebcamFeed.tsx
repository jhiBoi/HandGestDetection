import { useEffect, useRef, useState, useCallback } from "react";
import { Camera, CameraOff, Hand } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

// Hand landmark connections for drawing skeleton
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],           // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],           // Index
  [0, 9], [9, 10], [10, 11], [11, 12],      // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],    // Ring
  [0, 17], [17, 18], [18, 19], [19, 20],    // Pinky
  [5, 9], [9, 13], [13, 17]                  // Palm
];

export const WebcamFeed = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handLandmarkerRef = useRef<any>(null);
  const animationFrameRef = useRef<number>();

  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [handsDetected, setHandsDetected] = useState(0);
  const [gestureDetected, setGestureDetected] = useState("No detected hand gesture");
  const { toast } = useToast();

  // Load MediaPipe Hand Landmarker
  const loadHandLandmarker = async () => {
    try {
      const { HandLandmarker, FilesetResolver } = await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0"
      );

      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );

      handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
      });

      return true;
    } catch (error) {
      console.error("Error loading hand landmarker:", error);
      return false;
    }
  };

  // Draw hand landmarks on canvas
  const drawHandLandmarks = useCallback((landmarks: any[], ctx: CanvasRenderingContext2D, width: number, height: number) => {
    landmarks.forEach((hand, handIndex) => {
      const color = handIndex === 0 ? "green" : "green"; // Green for first hand, blue for second
      const pointColor = handIndex === 0 ? "#86efac" : "#93c5fd";

      // Draw connections
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";

      HAND_CONNECTIONS.forEach(([start, end]) => {
        const startPoint = hand[start];
        const endPoint = hand[end];

        ctx.beginPath();
        ctx.moveTo(startPoint.x * width, startPoint.y * height);
        ctx.lineTo(endPoint.x * width, endPoint.y * height);
        ctx.stroke();
      });

      // Draw landmarks
      hand.forEach((landmark, index) => {
        const x = landmark.x * width;
        const y = landmark.y * height;

        const isFingertip = [4, 8, 12, 16, 20].includes(index);
        const radius = isFingertip ? 8 : 5;

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = isFingertip ? "#ffffff" : pointColor;
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    });
  }, []);

  // Detection loop
  const detectHands = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !handLandmarkerRef.current || !isActive) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx || video.readyState !== 4) {
      animationFrameRef.current = requestAnimationFrame(detectHands);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const startTimeMs = performance.now();
    const results = handLandmarkerRef.current.detectForVideo(video, startTimeMs);

    if (results.landmarks && results.landmarks.length > 0) {
      setHandsDetected(results.landmarks.length);

      // Draw landmarks
      drawHandLandmarks(results.landmarks, ctx, canvas.width, canvas.height);

      // Simple "OK" gesture detection for first hand
      const hand = results.landmarks[0];
      const thumbTip = hand[4];
      const indexTip = hand[8];
      const distance = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);

      if (distance < 0.05) {
        setGestureDetected("Detected gesture: OK");
      } else {
        setGestureDetected("No detected hand gesture");
      }

    } else {
      setHandsDetected(0);
      setGestureDetected("No detected hand gesture");
    }

    animationFrameRef.current = requestAnimationFrame(detectHands);
  }, [isActive, drawHandLandmarks]);

  const startWebcam = async () => {
    setIsLoading(true);
    try {
      const loaded = await loadHandLandmarker();
      if (!loaded) throw new Error("Failed to load hand detection model");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720 },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await new Promise((resolve) => {
          if (videoRef.current) {
            videoRef.current.onloadeddata = () => resolve(null);
          }
        });
        setIsActive(true);
        toast({
          title: "Hand detection active",
          description: "Show your hands to the camera",
        });
      }
    } catch (error) {
      console.error("Error starting webcam:", error);
      toast({
        title: "Camera access denied",
        description: "Please allow camera permissions to use this feature",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const stopWebcam = useCallback(() => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setIsActive(false);
      setHandsDetected(0);
      setGestureDetected("No detected hand gesture");
      toast({
        title: "Camera deactivated",
        description: "Hand detection stopped",
      });
    }
  }, [toast]);

  useEffect(() => {
    if (isActive) detectHands();
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [isActive, detectHands]);

  useEffect(() => {
    return () => stopWebcam();
  }, [stopWebcam]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      <div className="relative w-full aspect-video bg-card rounded-xl overflow-hidden shadow-[var(--shadow-card)] border border-border">
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted">
            <div className="text-center space-y-4">
              <Hand className="w-16 h-16 mx-auto text-muted-foreground" />
              <p className="text-muted-foreground">Hand detection is off</p>
            </div>
          </div>
        )}

        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={`w-full h-full object-cover transition-opacity duration-300 scale-x-[-1] ${
            isActive ? "opacity-100" : "opacity-0"
          }`}
        />

        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full scale-x-[-1] ${
            isActive ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Top-left: Hands detected */}
        {isActive && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-2 rounded-full">
            <div className={`w-2 h-2 rounded-full ${handsDetected > 0 ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
            <span className="text-white text-sm font-medium">
              {handsDetected > 0 ? `${handsDetected} hand${handsDetected > 1 ? "s" : ""} detected` : "No hands detected"}
            </span>
          </div>
        )}

        {/* Top-right: Gesture detected */}
        {isActive && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-2 rounded-full">
            <div className={`w-2 h-2 rounded-full ${gestureDetected.includes("Detected") ? "bg-green-500 animate-pulse" : "bg-red-500"}`} />
            <span className="text-white text-sm font-medium">
              {gestureDetected}
            </span>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Button
          onClick={isActive ? stopWebcam : startWebcam}
          disabled={isLoading}
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground transition-[var(--transition-smooth)]"
        >
          {isLoading ? (
            "Loading model..."
          ) : isActive ? (
            <>
              <CameraOff className="mr-2 h-5 w-5" />
              Stop Detection
            </>
          ) : (
            <>
              <Hand className="mr-2 h-5 w-5" />
              Start Hand Detection
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default WebcamFeed;
