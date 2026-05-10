/**
 * IndexedDB storage service for offline data management
 */
class StorageService {
    constructor() {
        this.dbName = 'DarelyDB';
        this.dbVersion = 1;
        this.db = null;
    }
    /**
     * Initialize the IndexedDB database
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            request.onerror = () => {
                console.error('IndexedDB failed to open:', request.error);
                reject(request.error);
            };
            request.onsuccess = () => {
                this.db = request.result;
                console.log('IndexedDB opened successfully');
                resolve();
            };
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                // Create object stores
                if (!db.objectStoreNames.contains('queuedOperations')) {
                    const queueStore = db.createObjectStore('queuedOperations', { keyPath: 'id' });
                    queueStore.createIndex('type', 'type', { unique: false });
                    queueStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
                if (!db.objectStoreNames.contains('cachedData')) {
                    const cacheStore = db.createObjectStore('cachedData', { keyPath: 'key' });
                    cacheStore.createIndex('timestamp', 'timestamp', { unique: false });
                }
                console.log('IndexedDB schema created/updated');
            };
        });
    }
    /**
     * Save data to cache
     */
    async saveToCache(key, data, ttlMs) {
        if (!this.db) {
            await this.init();
        }
        const cachedData = {
            key,
            data,
            timestamp: Date.now(),
            expiresAt: ttlMs ? Date.now() + ttlMs : undefined
        };
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['cachedData'], 'readwrite');
            const store = transaction.objectStore('cachedData');
            const request = store.put(cachedData);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Get data from cache
     */
    async getFromCache(key) {
        if (!this.db) {
            await this.init();
        }
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['cachedData'], 'readonly');
            const store = transaction.objectStore('cachedData');
            const request = store.get(key);
            request.onsuccess = () => {
                const result = request.result;
                if (!result) {
                    resolve(null);
                    return;
                }
                // Check if data has expired
                if (result.expiresAt && Date.now() > result.expiresAt) {
                    this.removeFromCache(key);
                    resolve(null);
                    return;
                }
                resolve(result.data);
            };
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Remove data from cache
     */
    async removeFromCache(key) {
        if (!this.db) {
            await this.init();
        }
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['cachedData'], 'readwrite');
            const store = transaction.objectStore('cachedData');
            const request = store.delete(key);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Clear all cached data
     */
    async clearCache() {
        if (!this.db) {
            await this.init();
        }
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['cachedData'], 'readwrite');
            const store = transaction.objectStore('cachedData');
            const request = store.clear();
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Queue an operation for later sync
     */
    async queueOperation(type, data) {
        if (!this.db) {
            await this.init();
        }
        const operation = {
            id: `${type}_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
            type,
            data,
            timestamp: Date.now(),
            retryCount: 0
        };
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['queuedOperations'], 'readwrite');
            const store = transaction.objectStore('queuedOperations');
            const request = store.add(operation);
            request.onsuccess = () => resolve(operation.id);
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Get all queued operations
     */
    async getQueuedOperations() {
        if (!this.db) {
            await this.init();
        }
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['queuedOperations'], 'readonly');
            const store = transaction.objectStore('queuedOperations');
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Remove a queued operation
     */
    async removeQueuedOperation(id) {
        if (!this.db) {
            await this.init();
        }
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['queuedOperations'], 'readwrite');
            const store = transaction.objectStore('queuedOperations');
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Update retry count for a queued operation
     */
    async updateOperationRetryCount(id, retryCount) {
        if (!this.db) {
            await this.init();
        }
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['queuedOperations'], 'readwrite');
            const store = transaction.objectStore('queuedOperations');
            const getRequest = store.get(id);
            getRequest.onsuccess = () => {
                const operation = getRequest.result;
                if (operation) {
                    operation.retryCount = retryCount;
                    const putRequest = store.put(operation);
                    putRequest.onsuccess = () => resolve();
                    putRequest.onerror = () => reject(putRequest.error);
                }
                else {
                    resolve();
                }
            };
            getRequest.onerror = () => reject(getRequest.error);
        });
    }
    /**
     * Clear all queued operations
     */
    async clearQueuedOperations() {
        if (!this.db) {
            await this.init();
        }
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['queuedOperations'], 'readwrite');
            const store = transaction.objectStore('queuedOperations');
            const request = store.clear();
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
    /**
     * Sync queued operations with server
     */
    async syncWithServer() {
        const operations = await this.getQueuedOperations();
        let success = 0;
        let failed = 0;
        for (const operation of operations) {
            try {
                const result = await this.processOperation(operation);
                if (result) {
                    await this.removeQueuedOperation(operation.id);
                    success++;
                }
                else {
                    // Increment retry count
                    await this.updateOperationRetryCount(operation.id, operation.retryCount + 1);
                    // Remove if too many retries
                    if (operation.retryCount >= 3) {
                        await this.removeQueuedOperation(operation.id);
                    }
                    failed++;
                }
            }
            catch (error) {
                console.error('Failed to process operation:', operation, error);
                await this.updateOperationRetryCount(operation.id, operation.retryCount + 1);
                if (operation.retryCount >= 3) {
                    await this.removeQueuedOperation(operation.id);
                }
                failed++;
            }
        }
        return { success, failed };
    }
    /**
     * Process a single queued operation
     */
    async processOperation(operation) {
        const token = localStorage.getItem('token');
        if (!token) {
            return false;
        }
        try {
            let response;
            switch (operation.type) {
                case 'completion':
                    response = await fetch('/api/dares/complete', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify(operation.data)
                    });
                    break;
                case 'preference':
                    response = await fetch('/api/users/preferences', {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify(operation.data)
                    });
                    break;
                case 'spin':
                    response = await fetch('/api/dares/spin', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    break;
                default:
                    console.warn('Unknown operation type:', operation.type);
                    return false;
            }
            return response.ok;
        }
        catch (error) {
            console.error('Network error processing operation:', error);
            return false;
        }
    }
    /**
     * Check if we're online
     */
    isOnline() {
        return navigator.onLine;
    }
    /**
     * Get storage usage information
     */
    async getStorageInfo() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                    used: estimate.usage || 0,
                    quota: estimate.quota || 0
                };
            }
            catch (error) {
                console.error('Failed to get storage estimate:', error);
            }
        }
        return null;
    }
}
export const storageService = new StorageService();
