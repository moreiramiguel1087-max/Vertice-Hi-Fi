import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { CartItem } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

// Blueprint volumetric constraints (synchronized with firebase-blueprint.json & firestore.rules)
const LIMITS = {
  uidMax: 128,
  displayNameMax: 120,
  emailMax: 180,
  orderNumberMax: 16,
  customerNameMax: 120,
  phoneMax: 30,
  addressMax: 200,
  postalCodeMax: 60,
  paymentMethodMax: 60,
  itemLinesMax: 20,
  itemLineTextMax: 240,
};

function sanitizeStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function syncUserProfile(user: User): Promise<void> {
  if (!user.uid || !user.email) return;

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = sanitizeStr(
    user.displayName || user.email.split('@')[0] || 'Cliente',
    LIMITS.displayNameMax
  );
  const email = sanitizeStr(user.email, LIMITS.emailMax);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: sanitizeStr(user.uid, LIMITS.uidMax),
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName,
        email,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export interface CreateOrderInput {
  user: User;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: string;
  items: CartItem[];
  totalEur: number;
}

export async function createAuthenticatedOrder(
  input: CreateOrderInput
): Promise<string> {
  const {
    user,
    orderNumber,
    customerName,
    phone,
    address,
    postalCode,
    paymentMethod,
    items,
    totalEur,
  } = input;

  if (!user.emailVerified) {
    throw new Error('A conta precisa de ter um email verificado para finalizar a compra.');
  }

  const itemLines = items
    .slice(0, LIMITS.itemLinesMax)
    .map((item) =>
      sanitizeStr(
        `${item.quantity}× ${item.product.name} (${item.variant}) — €${
          item.product.priceEur * item.quantity
        }`,
        LIMITS.itemLineTextMax
      )
    );

  if (itemLines.length === 0) {
    throw new Error('O carrinho não contém artigos válidos.');
  }

  const payload = {
    orderNumber: sanitizeStr(orderNumber, LIMITS.orderNumberMax),
    userId: sanitizeStr(user.uid, LIMITS.uidMax),
    customerName: sanitizeStr(customerName, LIMITS.customerNameMax),
    customerEmail: sanitizeStr(user.email || '', LIMITS.emailMax),
    phone: sanitizeStr(phone, LIMITS.phoneMax),
    address: sanitizeStr(address, LIMITS.addressMax),
    postalCode: sanitizeStr(postalCode, LIMITS.postalCodeMax),
    paymentMethod: sanitizeStr(paymentMethod, LIMITS.paymentMethodMax),
    itemLines,
    totalEur: Math.max(0, Math.min(1000000, Math.round(totalEur))),
    status: 'Em Preparação' as const,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'orders'), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'orders');
  }
}
