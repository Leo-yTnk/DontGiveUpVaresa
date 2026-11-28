const db = new Promise((resolve, reject) => {
  const request = indexedDB.open("varesa-expedicao", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("journal");
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export async function read(key = "profile") {
  const database = await db;
  return new Promise((resolve, reject) => {
    const request = database.transaction("journal").objectStore("journal").get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function writeStudy(journal, revision, profile) {
  const database = await db;
  return new Promise((resolve, reject) => {
    const transaction = database.transaction("journal", "readwrite");
    const store = transaction.objectStore("journal");
    const current = store.get("learning-v1");
    let error;
    current.onsuccess = () => {
      if ((current.result?.revision ?? 0) !== revision) {
        error = Error("O diário mudou em outra aba. Recarregue esta página ou exporte uma cópia antes de sair.");
        transaction.abort();
        return;
      }
      store.put({ ...journal, revision: revision + 1 }, "learning-v1");
      if (profile !== undefined) store.put(profile, "profile");
    };
    transaction.oncomplete = () => resolve(revision + 1);
    transaction.onabort = () => reject(error ?? transaction.error);
  });
}
