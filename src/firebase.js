
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";
// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyChukAWz0F3OofgD0ml4wePISxmmO_aFXw",
  authDomain: "shree-hari-vivah-manch.firebaseapp.com",
  databaseURL:
    "https://shree-hari-vivah-manch-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "shree-hari-vivah-manch",
  storageBucket: "shree-hari-vivah-manch.firebasestorage.app",
  messagingSenderId: "115177618373",
  appId: "1:115177618373:web:1c3ef06ba6b22ec7f169ac",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Realtime Database
export const db = getDatabase(app);
export const auth = getAuth(app);
// Firebase App
export default app;
