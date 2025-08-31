import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBiZ0eM7_0YfvqAfSjhQAaDPhkERgOjSPY",
  authDomain: "discord-clone-448ec.firebaseapp.com",
  databaseURL: "https://discord-clone-448ec-default-rtdb.firebaseio.com",
  projectId: "discord-clone-448ec",
  storageBucket: "discord-clone-448ec.firebasestorage.app",
  messagingSenderId: "605877491525",
  appId: "1:605877491525:web:d6a1fb91060a51aee8102c"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export default app;