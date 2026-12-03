export const LOCAL_API_URL = "http://localhost:5000";
export const LIVE_API_URL = "https://mbbs-backend-4niv.onrender.com";

export const LOCAL_STUDENT_URL = "http://localhost:3000";
export const LIVE_STUDENT_URL = "https://mbbs-student-git-main-anjali-8b47.vercel.app";

const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || (isLocalhost ? LOCAL_API_URL : LIVE_API_URL);

export const STUDENT_PORTAL_URL =
  import.meta.env.VITE_STUDENT_URL || (isLocalhost ? LOCAL_STUDENT_URL : LIVE_STUDENT_URL);

export default API_BASE_URL;
