import React, { useEffect, useState } from 'react';

function EmotionHistory() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/logs')
      .then(res => res.json())
      .then(data => {
        // Sort by newest first
        const sortedLogs = data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setLogs(sortedLogs);
      })
      .catch(err => console.error('Error fetching logs:', err));
  }, []);

  return (
    <div className="container mt-5">
      <h3 className="mb-3">🕒 Emotion History</h3>
      {logs.length === 0 && <p>No logs yet.</p>}
      {logs.map((log, idx) => (
        <div key={idx} className="card mb-2 shadow-sm">
          <div className="card-body">
            <h5 className="card-title">
              {log.emotion.charAt(0).toUpperCase() + log.emotion.slice(1)}
            </h5>
            <h6 className="card-subtitle mb-2 text-muted">
              {new Date(log.createdAt).toLocaleString()}
            </h6>
            <ul>
              {log.suggestedTasks.map((task, i) => (
                <li key={i}>{task}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}

export default EmotionHistory;
