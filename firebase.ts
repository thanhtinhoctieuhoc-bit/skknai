import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBFzOOjFqtue3l9uDzpmYdvsKdPDONk7AE",
  authDomain: "skkn-a9844.firebaseapp.com",
  projectId: "skkn-a9844",
  storageBucket: "skkn-a9844.firebasestorage.app",
  messagingSenderId: "36540249305",
  appId: "1:36540249305:web:5648f07640a7f6fcffbac8"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const saveSKKNToFirebase = async (title: string, content: string, plainText: string) => {
  try {
    const docRef = await addDoc(collection(db, "saved_skkn"), {
      title,
      content,
      plainText,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (e) {
    console.error("Error adding document: ", e);
    throw e;
  }
};
