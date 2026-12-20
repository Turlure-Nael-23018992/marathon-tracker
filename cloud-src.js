// Comptes + synchronisation (Firebase Auth + Firestore). Compilé en cloud.js par esbuild.
import { initializeApp } from "firebase/app";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, GoogleAuthProvider, signInWithPopup
} from "firebase/auth";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, onSnapshot, collection, getDocs, deleteDoc
} from "firebase/firestore";

let auth = null, db = null;

window.Cloud = {
  ready: false,
  init(config) {
    if (!config || !config.apiKey) return false;
    const app = initializeApp(config);
    auth = getAuth(app);
    auth.languageCode = "fr";
    try {
      db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
    } catch (e) {
      db = initializeFirestore(app, {});
    }
    this.ready = true;
    return true;
  },
  onUser(cb) { return onAuthStateChanged(auth, cb); },
  signIn: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
  signUp: (email, pw) => createUserWithEmailAndPassword(auth, email, pw),
  reset: (email) => sendPasswordResetEmail(auth, email),
  google: () => signInWithPopup(auth, new GoogleAuthProvider()),
  signOut: () => signOut(auth),
  subscribe(uid, cb, err) {
    return onSnapshot(doc(db, "users", uid), { includeMetadataChanges: true },
      (snap) => cb(snap.exists() ? snap.data() : null, snap.metadata), err);
  },
  save: (uid, data) => setDoc(doc(db, "users", uid), data),
  async listImages(uid) {
    const out = {};
    const snap = await getDocs(collection(db, "users", uid, "images"));
    snap.forEach((d) => { out[d.id] = d.data(); });
    return out;
  },
  putImage: (uid, id, dataUrl) => setDoc(doc(db, "users", uid, "images", id), { data: dataUrl, t: Date.now() }),
  deleteImage: (uid, id) => deleteDoc(doc(db, "users", uid, "images", id))
};
