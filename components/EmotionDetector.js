import React, { useRef, useEffect, useState } from "react";
import * as faceapi from "face-api.js";
import Webcam from "react-webcam";

function EmotionDetector() {
  const webcamRef = useRef();
  const [emotion, setEmotion] = useState("Loading...");
  const [isLoaded, setIsLoaded] = useState(false);

  // Load face-api models
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = process.env.PUBLIC_URL + "/models";
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);
      setIsLoaded(true);
    };
    loadModels();
  }, []);

  // Detect face expressions
  useEffect(() => {
    const interval = setInterval(async () => {
      if (
        webcamRef.current &&
        webcamRef.current.video.readyState === 4 &&
        isLoaded
      ) {
        const video = webcamRef.current.video;
        const detections = await faceapi
          .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detections && detections.expressions) {
          const expr = detections.expressions;
          const sorted = Object.entries(expr).sort((a, b) => b[1] - a[1]);
          setEmotion(sorted[0][0]);
        }
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [isLoaded]);

  return (
    <div className="mt-4">
      <h3 className="mb-2">Detected Emotion: <span className="text-info">{emotion}</span></h3>
      <Webcam ref={webcamRef} audio={false} height={320} width={480} />
    </div>
  );
}

export default EmotionDetector;
