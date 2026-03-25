// src/config/firebase.config.ts

import * as admin from 'firebase-admin';
import * as path from 'path';


const serviceAccountPath = path.join(process.cwd(), 'src', 'config', 'firebase-auth.json');

export const initializeFirebase = () => {
  if (!admin.apps.length) { 
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
    });
    console.log('Firebase Admin SDK initialized successfully');
  }
};

export const firebaseAdmin = admin;