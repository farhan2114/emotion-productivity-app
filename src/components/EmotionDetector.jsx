import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

function EmotionDetector({ onNewEmotion }) {
  const videoRef = useRef(null);
  const [detectedEmotion, setDetectedEmotion] = useState('');
  const [suggestedTasks, setSuggestedTasks] = useState([]);
  const [emotionHistory, setEmotionHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  // Load face-api.js models
  useEffect(() => {
    const loadModels = async () => {
      const MODEL_URL = process.env.PUBLIC_URL + '/models';
      await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
    };
    loadModels();
  }, []);

  // Start webcam stream
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true }).then((stream) => {
      videoRef.current.srcObject = stream;
    });
  }, []);

  // Fetch emotion logs every 5 seconds
  useEffect(() => {
    const fetchEmotionLogs = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/emotion/logs');
        const data = await res.json();
        setEmotionHistory(data);
      } catch (error) {
        console.error('Error fetching emotion logs:', error);
      }
    };

    fetchEmotionLogs();
    const interval = setInterval(fetchEmotionLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  // Detect emotions
  useEffect(() => {
    const interval = setInterval(async () => {
      if (videoRef.current) {
        const detections = await faceapi
          .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detections?.expressions) {
          const emotions = detections.expressions;
          const topEmotion = Object.keys(emotions).reduce((a, b) =>
            emotions[a] > emotions[b] ? a : b
          );
          handleEmotionDetected(topEmotion);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getEmotionClass = (emotion) => {
    switch (emotion) {
      case 'happy': return 'bg-success text-white';
      case 'angry': return 'bg-danger text-white';
      case 'sad': return 'bg-primary text-white';
      case 'surprised': return 'bg-warning text-dark';
      case 'neutral': return 'bg-secondary text-white';
      default: return 'bg-light text-dark';
    }
  };

  const handleEmotionDetected = async (emotion) => {
    setDetectedEmotion(emotion);
    try {
      const response = await fetch('http://localhost:5000/api/emotion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emotion }),
      });
      const data = await response.json();
      setSuggestedTasks(data.suggestedTasks);

      if (onNewEmotion) onNewEmotion();
    } catch (error) {
      console.error('Error sending emotion to backend:', error);
    }
  };

const handleClearHistory = async () => {
  try {
    await fetch('http://localhost:5000/api/emotion/logs/clear', {
      method: 'DELETE',
    });
    // Re-fetch logs to reflect change
    const res = await fetch('http://localhost:5000/api/emotion/logs');
    const data = await res.json();
    setEmotionHistory(data);
  } catch (err) {
    console.error('Error clearing history:', err);
  }
};


  return (
    <div className={`container mt-5 p-4 rounded ${darkMode ? 'bg-dark text-white' : 'bg-light text-dark'}`}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Emotion-Based Productivity Assistant</h2>
        <button
          className={`btn ${darkMode ? 'btn-light' : 'btn-dark'}`}
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </div>

      <video
        ref={videoRef}
        autoPlay
        muted
        width="480"
        height="360"
        className="border rounded"
      />

      <h4 className="mt-4">
        Detected Emotion: <strong>{detectedEmotion}</strong>
      </h4>


      {suggestedTasks.length > 0 && (
        <div className="mt-3">
          <h5>Suggested Tasks:</h5>
          <ul className="list-group">
            {suggestedTasks.map((task, idx) => (
              <li
                key={idx}
                className={`list-group-item ${darkMode ? 'bg-secondary text-white' : ''}`}
              >
                {task}
              </li>
            ))}
          </ul>
        </div>
      )}
 

    </div>
  );
}



export default EmotionDetector;
