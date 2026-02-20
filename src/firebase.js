import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAB7Q8Ttt05E7CH-dqhksin4taQP7fx5SM",
    authDomain: "studio-1484849270-2af16.firebaseapp.com",
    projectId: "studio-1484849270-2af16",
    storageBucket: "studio-1484849270-2af16.firebasestorage.app",
    messagingSenderId: "334944448019",
    appId: "1:334944448019:web:674faa85dc57d8f4a219e6"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export default app;
