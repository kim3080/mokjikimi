// C:\Users\User\Dev\mokjikimi\src\index.js

// Firebase Config
export { default as app, auth, db, storage, googleProvider } from './firebase/config.js';

// Authentication Service
export {
  loginWithGoogle,
  loginAsGuest,
  logout,
  subscribeToAuthState,
  updateUserSettings
} from './services/authService.js';

// Posture Data & Dashboard Chart Service
export {
  savePostureSession,
  getDailyStatsForChart,
  getTodaySummary
} from './services/postureService.js';

// Screen Capture & Archive Service
export {
  saveCaptureImageAndLog,
  getCaptureLogs,
  deleteCaptureLog
} from './services/captureService.js';

// AI Feedback Service (Gemini 3.8 Flash)
export {
  generatePostureFeedback
} from './services/feedbackService.js';

// Vision & Canvas Auto-Capture Module
export {
  captureCanvasFrame,
  PostureCaptureController
} from './vision/canvasCapture.js';
