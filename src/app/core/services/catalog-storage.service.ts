import { Injectable } from '@angular/core';
import { CatalogFunctionDescriptor, CatalogNodeDescriptor } from '../../store/app.state';

export interface CatalogSnapshot {
  nodes: CatalogNodeDescriptor[];
  functions: CatalogFunctionDescriptor[];
  updatedAt: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogStorageService {
  private readonly dbName = 'strategy-catalog';
  private readonly storeName = 'catalog-cache';
  private readonly storageKey = 'strategy-catalog-cache';

  async load(): Promise<CatalogSnapshot | null> {
    if (!this.isBrowser()) {
      return null;
    }

    try {
      const db = await this.openDatabase();
      const snapshot = await this.readFromIndexedDb<CatalogSnapshot>(db, 'latest');
      if (snapshot) {
        return snapshot;
      }
    } catch (error) {
      console.warn('[CatalogStorageService] Failed to read catalog from IndexedDB', error);
    }

    return this.readFromLocalStorage();
  }

  async save(snapshot: CatalogSnapshot): Promise<void> {
    if (!this.isBrowser()) {
      return;
    }

    try {
      const db = await this.openDatabase();
      await this.writeToIndexedDb(db, 'latest', snapshot);
    } catch (error) {
      console.warn('[CatalogStorageService] Failed to persist catalog to IndexedDB', error);
    }

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(snapshot));
    } catch (storageError) {
      console.warn('[CatalogStorageService] Failed to persist catalog to localStorage', storageError);
    }
  }

  async clear(): Promise<void> {
    if (!this.isBrowser()) {
      return;
    }

    try {
      const db = await this.openDatabase();
      await this.deleteFromIndexedDb(db, 'latest');
    } catch (error) {
      console.warn('[CatalogStorageService] Failed to clear catalog from IndexedDB', error);
    }

    try {
      localStorage.removeItem(this.storageKey);
    } catch (storageError) {
      console.warn('[CatalogStorageService] Failed to clear catalog from localStorage', storageError);
    }
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof indexedDB !== 'undefined';
  }

  private openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  private readFromIndexedDb<T>(db: IDBDatabase, key: IDBValidKey): Promise<T | null> {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readonly');
      const store = transaction.objectStore(this.storeName);
      const request = store.get(key);
      request.onsuccess = () => {
        resolve((request.result as T) || null);
      };
      request.onerror = () => reject(request.error);
    });
  }

  private writeToIndexedDb<T>(db: IDBDatabase, key: IDBValidKey, value: T): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(value as any, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private deleteFromIndexedDb(db: IDBDatabase, key: IDBValidKey): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(this.storeName, 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private readFromLocalStorage(): CatalogSnapshot | null {
    if (!this.isBrowser()) {
      return null;
    }

    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        return null;
      }
      return JSON.parse(raw) as CatalogSnapshot;
    } catch (error) {
      console.warn('[CatalogStorageService] Failed to parse catalog from localStorage', error);
      return null;
    }
  }
}
