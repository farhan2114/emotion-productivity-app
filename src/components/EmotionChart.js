import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function EmotionChart() {
  const [data, setData] = useState([]);

  const emotionMap = {
    happy: 5,
    neutral: 3,
    sad: 1,
    angry: 0,
    surprised: 4,
    fearful: 2
  };

useEffect(() => {
  fetch('http://localhost:5000/api/logs')
    .then(res => res.json())
    .then(raw => {
      const formatted = raw.map(log => {
        const timeSource = log.timestamp || log.createdAt || log._id;
        let date = new Date(timeSource);

        // Fallback if timestamp is a MongoDB ObjectId (extract timestamp)
        if (typeof timeSource === 'string' && timeSource.length === 24 && date.toString() === 'Invalid Date') {
          const timestampHex = timeSource.substring(0, 8);
          const timestamp = parseInt(timestampHex, 16) * 1000;
          date = new Date(timestamp);
        }

        return {
          emotion: log.emotion,
          level: emotionMap[log.emotion.toLowerCase()] || 0,
          time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
      });
      setData(formatted);
    })
    .catch(err => console.error('Error fetching chart data:', err));
}, []);


  return (
    <div className="mt-5">
      <h4 className="mb-3">📈 Emotion Trend Chart</h4>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid stroke="#ccc" />
          <XAxis dataKey="time" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Line type="monotone" dataKey="level" stroke="#007bff" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default EmotionChart;
