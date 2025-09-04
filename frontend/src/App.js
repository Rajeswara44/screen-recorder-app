import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [recording, setRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [timer, setTimer] = useState(0);
  const [maxTime] = useState(180); // 3 minutes
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [recordings, setRecordings] = useState([]);
  const [currentView, setCurrentView] = useState('recorder'); // 'recorder' or 'list'
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    fetchRecordings();
  }, []);

  const fetchRecordings = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/recordings');
      setRecordings(response.data);
    } catch (error) {
      console.error('Error fetching recordings:', error);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { mediaSource: 'screen' },
        audio: true,
      });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        setRecordedChunks(chunks);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecording(true);
      setTimer(0);
      timerRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev >= maxTime - 1) {
            stopRecording();
            return maxTime;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const downloadRecording = () => {
    if (recordedChunks.length > 0) {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recording-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const uploadRecording = async () => {
    if (recordedChunks.length > 0) {
      setUploading(true);
      setUploadMessage('');
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const formData = new FormData();
      formData.append('recording', blob, `recording-${Date.now()}.webm`);

      try {
        const response = await axios.post('http://localhost:5000/api/recordings', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setUploadMessage('Recording uploaded successfully!');
        fetchRecordings();
      } catch (error) {
        setUploadMessage('Failed to upload recording.');
        console.error('Upload error:', error);
      } finally {
        setUploading(false);
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const playRecording = (filename) => {
    const url = `http://localhost:5000/uploads/${filename}`;
    if (videoRef.current) {
      videoRef.current.src = url;
      videoRef.current.play();
    }
  };

  return (
    <div className="App">
      <h1>Screen Recorder App</h1>
      <nav>
        <button onClick={() => setCurrentView('recorder')}>Recorder</button>
        <button onClick={() => setCurrentView('list')}>Recordings List</button>
      </nav>

      {currentView === 'recorder' && (
        <div className="recorder">
          <div className="controls">
            {!recording ? (
              <button onClick={startRecording}>Start Recording</button>
            ) : (
              <button onClick={stopRecording}>Stop Recording</button>
            )}
            <div className="timer">Time: {formatTime(timer)} / {formatTime(maxTime)}</div>
          </div>

          {recordedChunks.length > 0 && (
            <div className="preview">
              <h3>Preview</h3>
              <video ref={videoRef} controls width="640" height="360"></video>
              <div className="actions">
                <button onClick={downloadRecording}>Download</button>
                <button onClick={uploadRecording} disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
              {uploadMessage && <p>{uploadMessage}</p>}
            </div>
          )}
        </div>
      )}

      {currentView === 'list' && (
        <div className="recordings-list">
          <h3>Uploaded Recordings</h3>
          {recordings.length === 0 ? (
            <p>No recordings yet.</p>
          ) : (
            <ul>
              {recordings.map(recording => (
                <li key={recording.id}>
                  <div>
                    <strong>{recording.originalname}</strong>
                    <p>Size: {(recording.size / 1024 / 1024).toFixed(2)} MB</p>
                    <p>Created: {new Date(recording.createdAt).toLocaleString()}</p>
                    <button onClick={() => playRecording(recording.filename)}>Play</button>
                  </div>
                  <video ref={videoRef} controls width="320" height="180"></video>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
