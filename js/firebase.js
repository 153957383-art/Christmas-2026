import { initializeApp }
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider
}
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    getFirestore
}
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
    getStorage
}
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

console.log("firebase.js start ✅");

const firebaseConfig = {

    apiKey: "AIzaSyDiNceNXbfzV0vg1D0Eb2Hue5hQ1MBSSIY",

    authDomain: "christmas-trees-dcd68.firebaseapp.com",

    projectId: "christmas-trees-dcd68",

    storageBucket: "christmas-trees-dcd68.firebasestorage.app",

    messagingSenderId: "51110570053",

    appId: "1:51110570053:web:73b260186c35a738fe5b2c",

    measurementId: "G-MJW41K986L"

};

const app = initializeApp(firebaseConfig);

console.log("firebase initialized ✅");

/* Authentication */

export const auth =
getAuth(app);

export const provider =
new GoogleAuthProvider();

/* Firestore */

export const db =
getFirestore(app);

/* Storage */

export const storage =
getStorage(app);

console.log("Firestore Connected ✅");

console.log("Storage Connected ✅");