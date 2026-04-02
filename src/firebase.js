import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // ✅ INI SAJA
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCKvBVFiopsLoi90AdjnlQfVmS_v9vjLIA",
  authDomain: "coaching-tracker-1c930.firebaseapp.com",
  projectId: "coaching-tracker-1c930",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);