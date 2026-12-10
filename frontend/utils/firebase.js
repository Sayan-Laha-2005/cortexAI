// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "cortexai-7b16e.firebaseapp.com",
  projectId: "cortexai-7b16e",
  storageBucket: "cortexai-7b16e.firebasestorage.app",
  messagingSenderId: "656892165011",
  appId: "1:656892165011:web:3f54eae9ba271e4154c666",
  measurementId: "G-0G309ZBJ7K"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth=getAuth(app)
export const googleProvider=new GoogleAuthProvider()

export default app