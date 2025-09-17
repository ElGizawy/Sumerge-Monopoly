// firebase-init.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.2.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDEXG8LZ-sCKmlDs4u54EYR72rPXxOBKJ0",
  authDomain: "sumerge-talent.firebaseapp.com",
  projectId: "sumerge-talent",
  storageBucket: "sumerge-talent.firebasestorage.app",
  messagingSenderId: "300221729957",
  appId: "1:300221729957:web:df987881caed0b6d24514c",
  measurementId: "G-4CQYNDMW9Z"
};

export const app = initializeApp(firebaseConfig);
export const db  = getFirestore(app);
// quick smoke test
console.log("Firebase OK:", app.name);
