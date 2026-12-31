/* Connects the site to its backend. The steps are in BACKEND.md.
   firebase: null keeps everything in the visitor's own browser (preview). Paste your project's
   firebaseConfig here to use real accounts. These values are public by design: firestore.rules
   is what protects the data. Never put a service account key or a password in this file.
   upi: the UPI ID that receives Padasalai Plus payments. Empty means payments are closed. */
window.CONFIG = {
  firebase: null,
  upi: ''
};
