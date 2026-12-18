import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Firebase konfiguráció
const firebaseConfig = {

  apiKey: "AIzaSyAR76CJCHK2ARfWhR7JzafRT3hoyWcASJM",

  authDomain: "chefrent-farkas-tamas.firebaseapp.com",

  databaseURL: "https://chefrent-farkas-tamas-default-rtdb.europe-west1.firebasedatabase.app",

  projectId: "chefrent-farkas-tamas",

  storageBucket: "chefrent-farkas-tamas.firebasestorage.app",

  messagingSenderId: "1044562139556",

  appId: "1:1044562139556:web:155d97bad664eaddf1c931"
};

// Firebase inicializálása
export const firebaseApp = initializeApp(firebaseConfig);

// Hitelesítés
export const auth = getAuth(firebaseApp);

// Adatbázis
export const database = getDatabase(firebaseApp);
