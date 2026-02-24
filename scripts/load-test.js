import http from 'k6/http';
import { sleep, check } from 'k6';

/**
 * k6 Full Checkout Load Test Script - SHARED USER MODE
 * 
 * To overcome Firebase IP-based rate limits:
 * 1. setup() runs ONCE at the start.
 * 2. It performs ONE anonymous sign-in and creates ONE user profile.
 * 3. It returns the authentication token to all 300 VUs.
 * 4. All VUs share this single identity to browse and place orders.
 */

const FIREBASE_API_KEY = "AIzaSyC9K0Ol7xDWIZftLcOvTPQTaf2IlCrwD-E";
const PROJECT_ID = "front-back-learning";
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  stages: [
    { duration: '60s', target: 300 }, // Ramp-up to 300 users
    { duration: '4m', target: 300 },  // Maintain load
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],   // Shared mode should be stable
    http_req_duration: ['p(95)<1000'],
  },
};

/**
 * setup() runs once at the beginning.
 * Returns data to the default function as the first argument.
 */
export function setup() {
  const headers = { 'Content-Type': 'application/json' };

  // 1. ANONYMOUS SIGN-IN (Only once)
  const authUrl = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`;
  const authRes = http.post(authUrl, JSON.stringify({ returnSecureToken: true }), { headers });

  if (authRes.status !== 200) {
    throw new Error(`[SETUP FAILED] Auth Status: ${authRes.status} Body: ${authRes.body}`);
  }

  const authData = authRes.json();
  const idToken = authData.idToken;
  const uid = authData.localId;

  // 2. CREATE USER PROFILE in Firestore (Only once)
  const userUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}?updateMask.fieldPaths=email&updateMask.fieldPaths=role&updateMask.fieldPaths=name&updateMask.fieldPaths=id`;
  const userData = {
    fields: {
      email: { stringValue: 'shared-load-test@example.com' },
      role: { stringValue: 'customer' },
      name: { stringValue: 'Shared Load Test User' },
      id: { stringValue: uid }
    }
  };
  const profileRes = http.patch(userUrl, JSON.stringify(userData), {
    headers: { ...headers, Authorization: `Bearer ${idToken}` }
  });

  if (profileRes.status !== 200) {
    throw new Error(`[SETUP FAILED] Profile Status: ${profileRes.status} Body: ${profileRes.body}`);
  }

  console.log(`[SETUP SUCCESS] Shared User Identity: ${uid}`);

  return { idToken, uid };
}

export default function (data) {
  const { idToken, uid } = data;
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${idToken}`
  };

  // 3. LOAD HOMEPAGE (Frontend verification)
  const homeRes = http.get(`${BASE_URL}/`);
  check(homeRes, { 'home status is 200': (r) => r.status === 200 });

  // 4. GET PRODUCTS
  const productsUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/products`;
  const productsRes = http.get(productsUrl);

  if (!check(productsRes, { 'fetching products status is 200': (r) => r.status === 200 })) return;

  const productsList = productsRes.json().documents || [];
  if (productsList.length === 0) return;

  const randomProductDoc = productsList[Math.floor(Math.random() * productsList.length)];
  const productData = randomProductDoc.fields;
  const productId = randomProductDoc.name.split('/').pop();

  // 5. PLACE ORDER (Under the shared account)
  const orderUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/users/${uid}/orders`;
  const orderData = {
    fields: {
      userId: { stringValue: uid },
      customerName: { stringValue: 'Shared Load Test' },
      customerEmail: { stringValue: 'shared@example.com' },
      shippingAddress: { stringValue: 'Simulated Address' },
      total: { doubleValue: 99.99 },
      status: { stringValue: 'Pending' },
      createdAt: { timestampValue: new Date().toISOString() },
      items: {
        arrayValue: {
          values: [
            {
              mapValue: {
                fields: {
                  id: { stringValue: productId },
                  name: { stringValue: productData.name.stringValue },
                  price: { doubleValue: productData.price.doubleValue || productData.price.integerValue },
                  quantity: { integerValue: 1 },
                  image: {
                    mapValue: {
                      fields: {
                        imageUrl: { stringValue: productData.image.mapValue.fields.imageUrl.stringValue },
                        imageHint: { stringValue: productData.image.mapValue.fields.imageHint.stringValue }
                      }
                    }
                  }
                }
              }
            }
          ]
        }
      }
    }
  };

  const orderRes = http.post(orderUrl, JSON.stringify(orderData), { headers });

  check(orderRes, {
    'order placement status is 200': (r) => r.status === 200,
  });

  // 6. THINK TIME
  sleep(Math.random() * 2 + 1);
}

export function handleSummary(data) {
  return {
    'load-test-summary.json': JSON.stringify(data, null, 2),
  };
}
