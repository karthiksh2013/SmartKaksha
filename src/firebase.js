
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyCdrKTNOUeDZjOn4MpXkUZx3XaNW9IyaFI",
  authDomain: "smartkaksha-84dec.firebaseapp.com",
  databaseURL: "https://smartkaksha-84dec-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "smartkaksha-84dec",
  storageBucket: "smartkaksha-84dec.firebasestorage.app",
  messagingSenderId: "436365968919",
  appId: "1:436365968919:web:7fb735c342822f0677be52",
  measurementId: "G-BMXZ4EF9LB"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const database = getDatabase(app)
