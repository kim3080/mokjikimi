const DB = "mokjikimi-posture"
const STORE = "images"

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function run<T>(mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest<T>) {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode)
        const request = op(tx.objectStore(STORE))
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
        tx.oncomplete = () => db.close()
      }),
  )
}

export function saveShot(id: string, dataUrl: string) {
  return run("readwrite", (store) => store.put(dataUrl, id)).then(() => undefined)
}

export function loadShot(id: string) {
  return run<string | undefined>("readonly", (store) => store.get(id)).then((value) => value ?? null)
}

export function deleteShot(id: string) {
  return run("readwrite", (store) => store.delete(id)).then(() => undefined).catch(() => undefined)
}
