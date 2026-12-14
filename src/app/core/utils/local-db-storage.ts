/**
 * تخزين ملف SQLite (بايتات) داخل IndexedDB.
 * هذا هو المكان الذي تعيش فيه قاعدة البيانات المحلية بين زيارات التطبيق.
 */
const DATABASE_NAME = 'mojami-local';
const DATABASE_VERSION = 1;
const STORE_NAME = 'files';
const DATABASE_KEY = 'dictionary.sqlite';

function openIndexedDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('المتصفح لا يدعم IndexedDB المطلوبة للحفظ المحلي.'));
      return;
    }

    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('تعذّر فتح التخزين المحلي.'));
  });
}

export async function loadDatabaseBytes(): Promise<Uint8Array | null> {
  const database = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(DATABASE_KEY);
    request.onsuccess = () => {
      const value = request.result as ArrayBuffer | Uint8Array | undefined;
      if (!value) {
        resolve(null);
        return;
      }
      resolve(value instanceof Uint8Array ? value : new Uint8Array(value));
    };
    request.onerror = () => reject(request.error ?? new Error('تعذّر قراءة القاعدة.'));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => database.close();
  });
}

export async function saveDatabaseBytes(bytes: Uint8Array): Promise<void> {
  const database = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(bytes, DATABASE_KEY);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error('تعذّر حفظ قاعدة البيانات المحلية.'));
    };
  });
}
