import { getApps, initializeApp } from "@react-native-firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyBh205Ee9EbM3ErGCnqM6MPC66_GBwLkFo",
  appId: "1:435018137693:android:b87e4d55964973060a0db4",
  projectId: "globalcid-1dd44",
  messagingSenderId: "435018137693",
  storageBucket: "globalcid-1dd44.firebasestorage.app",
  databaseURL:"https://globalcid-1dd44-default-rtdb.firebaseio.com/"
};

export function initFirebase() {
  if (getApps().length === 0) {
    initializeApp(firebaseConfig);
    console.log("✅ Firebase inicializado");
  }
}