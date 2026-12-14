import { UserState, keyCodes } from "barrel"

class SaveManager {
  constructor() {
    this.dbName = "TheVertex_v1_save";
    this.storeName = "saves";
    this.db = null;
  }
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve();
      };
      request.onerror = () => reject(request.error);
    });
  }

  async save(slot, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(
        this.storeName,
        "readwrite"
      );
      const store = transaction.objectStore(this.storeName);
      store.put({...data,version: 1,savedAt: Date.now()}, slot);
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async load(slot) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(
        this.storeName,
        "readonly"
      );
      const request = transaction.objectStore(this.storeName).get(slot);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error);
    });
  }

  async delete(slot) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(
        this.storeName,
        "readwrite"
      ); transaction.objectStore(this.storeName).delete(slot);
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

export const saveManager = new SaveManager();

export async function saveGame() {
  await saveManager.save("user_key_controls", keyCodes);
  await saveManager.save("user_options", Object.fromEntries(Array.from(document.getElementById("options-center").querySelectorAll("input"), el => [ el.id, el.value ] )))
  await saveManager.save("user_state_save", UserState);
}

export async function revive() {
  const data = await saveManager.load("user_state_save");
  if (data) {
    Object.assign(UserState, data);
  }
  const kc = await saveManager.load("user_key_controls");
  if (kc) {
    Object.assign(keyCodes, kc);
  }
  const opts = await saveManager.load("user_options");
  if (opts) {
    Object.entries(opts).forEach(entry => document.getElementById(entry[0]).value = entry[1]);
  }
}
