import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyC1dx2KgGMNz9OJa0tg1v6oB34CgbytADE",
  authDomain: "smart-expense-tracker-636f0.firebaseapp.com",
  projectId: "smart-expense-tracker-636f0",
  storageBucket: "smart-expense-tracker-636f0.firebasestorage.app",
  messagingSenderId: "937448754695",
  appId: "1:937448754695:web:c28cd6e4a113f26da7a4a2",
  measurementId: "G-75BCC0L09J"
};

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
