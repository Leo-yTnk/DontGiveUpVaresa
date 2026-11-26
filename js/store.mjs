const db = new Promise((resolve, reject) => {
  let r = indexedDB.open("varesa-expedicao", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("journal");
  r.onsuccess = () => resolve(r.result);
  r.onerror = () => reject(r.error);
});
export async function read() {
  let d = await db;
  return new Promise((ok, no) => {
    let r = d.transaction("journal").objectStore("journal").get("profile");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
export async function write(value) {
  let d = await db;
  return new Promise((ok, no) => {
    let tx = d.transaction("journal", "readwrite");
    tx.objectStore("journal").put(value, "profile");
    tx.oncomplete = ok;
    tx.onabort = tx.onerror = () => no(tx.error);
  });
}
