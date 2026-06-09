import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// TODO: Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDkJ4p4F2sdI1Jy8Axk0VzHciAXsJ6GoGk",
  authDomain: "gsp-simops.firebaseapp.com",
  projectId: "gsp-simops",
  storageBucket: "gsp-simops.firebasestorage.app",
  messagingSenderId: "241248678312",
  appId: "1:241248678312:web:364e1e6f2ceace4308ad9d",
  measurementId: "G-8PRR8GEVSS"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
