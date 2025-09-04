# Screen Recorder App

A MERN stack web application that allows users to record their screen with microphone audio, preview, download, and upload recordings to a backend.

## Features

- Record active browser tab's screen with microphone audio
- Start/Stop recording with live timer (max 3 minutes)
- Preview recorded video
- Download recording locally
- Upload recording to backend
- View list of uploaded recordings with inline playback

## Tech Stack

- **Frontend**: React
- **Backend**: Node.js, Express
- **Database**: SQLite
- **File Storage**: Local filesystem (uploads folder)

## Prerequisites

- Node.js (v14 or higher)
- Chrome browser (required for screen recording)

## Setup Instructions

### Backend

1. Navigate to the backend directory:
   ```bash
   cd screen-recorder-app/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   The backend will run on http://localhost:5000

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd screen-recorder-app/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React app:
   ```bash
   npm start
   ```
   The frontend will run on http://localhost:3000

## Usage

1. Open the app in Chrome browser
2. Click "Start Recording" to begin screen recording
3. Select the tab/window to record and allow microphone access
4. Click "Stop Recording" when done (or it will auto-stop after 3 minutes)
5. Preview the recording
6. Download locally or upload to backend
7. View uploaded recordings in the "Recordings List" tab

## API Endpoints

- `POST /api/recordings` - Upload a recording
- `GET /api/recordings` - Get list of recordings
- `GET /api/recordings/:id` - Get recording details by ID

## Deployment

### Frontend
- Deploy to Vercel or Netlify
- Build command: `npm run build`
- Publish directory: `build`

### Backend
- Deploy to Render
- Set environment variable `PORT` if needed
- Ensure uploads folder is writable

### Database
- For production, consider using PostgreSQL or MySQL instead of SQLite
- For file storage, use cloud storage like AWS S3 or Cloudinary

## Known Limitations

- Chrome browser required for screen recording
- Recordings limited to 3 minutes
- File storage is local (not suitable for production)
- No user authentication
- Basic error handling
- SQLite database (not ideal for concurrent writes in production)

## Future Improvements

- Add user authentication
- Support for multiple file formats
- Cloud storage integration
- Video editing capabilities
- Real-time collaboration features
