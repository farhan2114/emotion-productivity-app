import React, { useState } from 'react';
import EmotionDetector from './components/EmotionDetector';
import EmotionHistory from './components/EmotionHistory';
import './App.css'; // You’ll define styles for dark/light mode here
import EmotionChart from './components/EmotionChart';
function App() {
  const [darkMode, setDarkMode] = useState(true);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  return (
    <div className={darkMode ? 'app dark-mode' : 'app light-mode'}>
      <div className="container mt-5">
        <div className="d-flex justify-content-between align-items-center">
          <h1 className="text-primary">Emotion-Based Productivity App</h1>
          <button onClick={toggleDarkMode} className="btn btn-light border">
            {darkMode ? '🌞 Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
        <p className="lead">This app adapts your tasks based on how you feel.</p>

        {/* Emotion detection component */}
        <EmotionDetector darkMode={darkMode} />

        <hr className="my-4" />

        {/* Emotion history timeline */}
        <EmotionHistory darkMode={darkMode} />
        <EmotionChart /> 
      </div>
    </div>
  );
}

export default App;