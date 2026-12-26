// Progress storage. Guests use localStorage; signed-in users use Firestore at
// users/{uid}. Pages only talk to this module and never to Firebase directly.
import { firebaseConfig } from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/12.0.0";
const GUEST_KEY = "omnifinance-progress";
const empty = () => ({ lessons: {}, quizzes: {} });

export const accountsEnabled = Boolean(firebaseConfig);

let sdk = null;
let user = null;
let loadError = null;
let progress = readGuest();
const listeners = new Set();

/** Keep only well-formed entries, so damaged data can't break a page. */
export function clean(data) {
  const quizzes = Object.entries(data?.quizzes ?? {}).filter(([, r]) =>
    Number.isFinite(r?.best) && Number.isFinite(r.attempts) && r.total > 0);
  return { lessons: { ...data?.lessons }, quizzes: Object.fromEntries(quizzes) };
}

function readGuest() {
  try {
    return clean(JSON.parse(localStorage.getItem(GUEST_KEY)));
  } catch {
    return empty();
  }
}

function notify() {
  for (const listener of listeners) listener({ user, progress, loadError });
}

export function mergeProgress(a, b) {
  const merged = { lessons: { ...a.lessons, ...b.lessons }, quizzes: { ...a.quizzes } };
  for (const [id, result] of Object.entries(b.quizzes ?? {})) {
    const other = merged.quizzes[id];
    merged.quizzes[id] = other
      ? { best: Math.max(other.best, result.best), total: result.total, attempts: other.attempts + result.attempts }
      : result;
  }
  return merged;
}

async function connect() {
  const [app, auth, db] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-auth.js`),
    import(`${SDK}/firebase-firestore.js`),
  ]);
  const instance = app.initializeApp(firebaseConfig);
  sdk = { auth, db, authClient: auth.getAuth(instance), dbClient: db.getFirestore(instance) };

  await new Promise((resolve, reject) => {
    auth.onAuthStateChanged(sdk.authClient, async (next) => {
      try {
        loadError = null;
        const loaded = next ? await loadAccount(next.uid) : readGuest();
        user = next;
        progress = loaded;
        notify();
        resolve();
      } catch (error) {
        console.error("Could not load saved progress", error);
        // Still show who is signed in, but never another person's progress.
        user = next;
        progress = empty();
        loadError = error;
        notify();
        reject(error);
      }
    });
  });
}

const accountDoc = (uid) => sdk.db.doc(sdk.dbClient, "users", uid);

async function loadAccount(uid) {
  const snapshot = await sdk.db.getDoc(accountDoc(uid));
  const saved = clean(snapshot.exists() ? snapshot.data() : null);
  const guest = readGuest();
  if (!Object.keys(guest.lessons).length && !Object.keys(guest.quizzes).length) return saved;

  // Carry guest progress into the account once, then clear it so the next
  // person to sign in on this browser doesn't inherit it.
  const merged = mergeProgress(saved, guest);
  await sdk.db.setDoc(accountDoc(uid), merged);
  localStorage.removeItem(GUEST_KEY);
  return merged;
}

// Keep guest progress in step when another tab saves, or on Back/Forward.
function syncGuest() {
  if (user) return;
  progress = readGuest();
  notify();
}
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => event.key === GUEST_KEY && syncGuest());
  window.addEventListener("pageshow", (event) => event.persisted && syncGuest());
}

/** Resolves once the signed-in state and progress are known. */
export const ready = accountsEnabled ? connect() : Promise.resolve();
ready.catch(() => {}); // pages that care await `ready` themselves

export function subscribe(listener) {
  listeners.add(listener);
  listener({ user, progress, loadError });
}

/** Another tab or device may have saved since this page loaded. */
async function refresh() {
  await ready;
  progress = user ? await loadAccount(user.uid) : readGuest();
}

async function save(change) {
  if (user) {
    await sdk.db.setDoc(accountDoc(user.uid), change, { merge: true });
  }
  progress = {
    lessons: { ...progress.lessons, ...change.lessons },
    quizzes: { ...progress.quizzes, ...change.quizzes },
  };
  if (!user) localStorage.setItem(GUEST_KEY, JSON.stringify(progress));
  notify();
}

export async function completeLesson(id) {
  await refresh();
  await save({ lessons: { [id]: true } });
}

export async function saveQuiz(id, score, total) {
  await refresh();
  const previous = progress.quizzes[id];
  await save({
    quizzes: {
      [id]: { best: Math.max(previous?.best ?? 0, score), total, attempts: (previous?.attempts ?? 0) + 1 },
    },
  });
}

export async function signUp(email, password) {
  await ready;
  await sdk.auth.createUserWithEmailAndPassword(sdk.authClient, email, password);
}
export async function signIn(email, password) {
  await ready;
  await sdk.auth.signInWithEmailAndPassword(sdk.authClient, email, password);
}
export async function resetPassword(email) {
  await ready;
  await sdk.auth.sendPasswordResetEmail(sdk.authClient, email);
}
export async function signOut() {
  await ready;
  await sdk.auth.signOut(sdk.authClient);
}
