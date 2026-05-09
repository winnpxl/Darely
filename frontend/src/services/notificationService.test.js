import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { notificationService } from './notificationService';
// Mock global objects
const mockServiceWorkerRegistration = {
    pushManager: {
        getSubscription: vi.fn(),
        subscribe: vi.fn()
    },
    showNotification: vi.fn()
};
const mockPushSubscription = {
    endpoint: 'https://fcm.googleapis.com/fcm/send/test-endpoint',
    getKey: vi.fn(),
    unsubscribe: vi.fn()
};
// Mock fetch
global.fetch = vi.fn();
// Mock navigator
Object.defineProperty(global, 'navigator', {
    value: {
        serviceWorker: {
            register: vi.fn(),
            getRegistration: vi.fn()
        }
    },
    writable: true
});
// Mock window objects
Object.defineProperty(global, 'window', {
    value: {
        Notification: {
            permission: 'default',
            requestPermission: vi.fn()
        },
        PushManager: {},
        atob: vi.fn(),
        btoa: vi.fn()
    },
    writable: true
});
// Mock Notification constructor
global.Notification = vi.fn();
global.Notification.permission = 'default';
global.Notification.requestPermission = vi.fn();
describe('NotificationService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Reset permission
        global.Notification.permission = 'default';
        // Mock localStorage
        Object.defineProperty(global, 'localStorage', {
            value: {
                getItem: vi.fn(() => 'mock-token'),
                setItem: vi.fn(),
                removeItem: vi.fn()
            },
            writable: true
        });
        // Mock atob/btoa
        global.atob = vi.fn((str) => str);
        global.btoa = vi.fn((str) => str);
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });
    describe('isSupported', () => {
        it('should return true when all required APIs are available', () => {
            expect(notificationService.isSupported()).toBe(true);
        });
        it('should return false when serviceWorker is not available', () => {
            // @ts-ignore
            delete navigator.serviceWorker;
            expect(notificationService.isSupported()).toBe(false);
        });
        it('should return false when PushManager is not available', () => {
            // @ts-ignore
            delete window.PushManager;
            expect(notificationService.isSupported()).toBe(false);
        });
        it('should return false when Notification is not available', () => {
            // @ts-ignore
            delete window.Notification;
            expect(notificationService.isSupported()).toBe(false);
        });
    });
    describe('getPermissionStatus', () => {
        it('should return current notification permission', () => {
            global.Notification.permission = 'granted';
            expect(notificationService.getPermissionStatus()).toBe('granted');
        });
        it('should return denied when not supported', () => {
            // @ts-ignore
            delete navigator.serviceWorker;
            expect(notificationService.getPermissionStatus()).toBe('denied');
        });
    });
    describe('requestPermission', () => {
        it('should request and return permission when granted', async () => {
            global.Notification.requestPermission = vi.fn().mockResolvedValue('granted');
            const permission = await notificationService.requestPermission();
            expect(global.Notification.requestPermission).toHaveBeenCalled();
            expect(permission).toBe('granted');
        });
        it('should return denied when not supported', async () => {
            // @ts-ignore
            delete navigator.serviceWorker;
            const permission = await notificationService.requestPermission();
            expect(permission).toBe('denied');
        });
        it('should handle permission request errors', async () => {
            global.Notification.requestPermission = vi.fn().mockRejectedValue(new Error('Permission denied'));
            const permission = await notificationService.requestPermission();
            expect(permission).toBe('denied');
        });
    });
    describe('subscribe', () => {
        beforeEach(() => {
            global.Notification.permission = 'granted';
            navigator.serviceWorker.getRegistration = vi.fn().mockResolvedValue(mockServiceWorkerRegistration);
            mockPushSubscription.getKey = vi.fn().mockReturnValue(new ArrayBuffer(8));
            global.fetch = vi.fn().mockResolvedValue({ ok: true });
        });
        it('should return false when not supported', async () => {
            // @ts-ignore
            delete navigator.serviceWorker;
            const result = await notificationService.subscribe();
            expect(result).toBe(false);
        });
        it('should return false when permission not granted', async () => {
            global.Notification.permission = 'denied';
            const result = await notificationService.subscribe();
            expect(result).toBe(false);
        });
        it('should use existing subscription if available', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockResolvedValue(mockPushSubscription);
            const result = await notificationService.subscribe();
            expect(mockServiceWorkerRegistration.pushManager.subscribe).not.toHaveBeenCalled();
            expect(global.fetch).toHaveBeenCalledWith('http://localhost:5000/api/notifications/subscribe', expect.objectContaining({
                method: 'POST',
                headers: expect.objectContaining({
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer mock-token'
                })
            }));
            expect(result).toBe(true);
        });
        it('should create new subscription if none exists', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockResolvedValue(null);
            mockServiceWorkerRegistration.pushManager.subscribe.mockResolvedValue(mockPushSubscription);
            const result = await notificationService.subscribe();
            expect(mockServiceWorkerRegistration.pushManager.subscribe).toHaveBeenCalledWith({
                userVisibleOnly: true,
                applicationServerKey: expect.any(Uint8Array)
            });
            expect(result).toBe(true);
        });
        it('should handle service worker registration failure', async () => {
            navigator.serviceWorker.getRegistration = vi.fn().mockResolvedValue(null);
            navigator.serviceWorker.register = vi.fn().mockRejectedValue(new Error('Registration failed'));
            const result = await notificationService.subscribe();
            expect(result).toBe(false);
        });
        it('should handle backend subscription failure', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockResolvedValue(mockPushSubscription);
            global.fetch = vi.fn().mockResolvedValue({ ok: false });
            const result = await notificationService.subscribe();
            expect(result).toBe(false);
        });
    });
    describe('unsubscribe', () => {
        beforeEach(() => {
            navigator.serviceWorker.getRegistration = vi.fn().mockResolvedValue(mockServiceWorkerRegistration);
            mockPushSubscription.unsubscribe = vi.fn().mockResolvedValue(true);
            global.fetch = vi.fn().mockResolvedValue({ ok: true });
        });
        it('should return false when not supported', async () => {
            // @ts-ignore
            delete navigator.serviceWorker;
            const result = await notificationService.unsubscribe();
            expect(result).toBe(false);
        });
        it('should return true when no subscription exists', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockResolvedValue(null);
            const result = await notificationService.unsubscribe();
            expect(result).toBe(true);
        });
        it('should unsubscribe and remove from backend', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockResolvedValue(mockPushSubscription);
            const result = await notificationService.unsubscribe();
            expect(mockPushSubscription.unsubscribe).toHaveBeenCalled();
            expect(global.fetch).toHaveBeenCalledWith('http://localhost:5000/api/notifications/unsubscribe', expect.objectContaining({
                method: 'DELETE',
                headers: expect.objectContaining({
                    'Authorization': 'Bearer mock-token'
                })
            }));
            expect(result).toBe(true);
        });
        it('should handle unsubscribe errors', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockRejectedValue(new Error('Unsubscribe failed'));
            const result = await notificationService.unsubscribe();
            expect(result).toBe(false);
        });
    });
    describe('isSubscribed', () => {
        beforeEach(() => {
            navigator.serviceWorker.getRegistration = vi.fn().mockResolvedValue(mockServiceWorkerRegistration);
        });
        it('should return false when not supported', async () => {
            // @ts-ignore
            delete navigator.serviceWorker;
            const result = await notificationService.isSubscribed();
            expect(result).toBe(false);
        });
        it('should return true when subscription exists', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockResolvedValue(mockPushSubscription);
            const result = await notificationService.isSubscribed();
            expect(result).toBe(true);
        });
        it('should return false when no subscription exists', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockResolvedValue(null);
            const result = await notificationService.isSubscribed();
            expect(result).toBe(false);
        });
        it('should handle errors gracefully', async () => {
            mockServiceWorkerRegistration.pushManager.getSubscription.mockRejectedValue(new Error('Check failed'));
            const result = await notificationService.isSubscribed();
            expect(result).toBe(false);
        });
    });
    describe('showNotification', () => {
        beforeEach(() => {
            global.Notification.permission = 'granted';
            navigator.serviceWorker.getRegistration = vi.fn().mockResolvedValue(mockServiceWorkerRegistration);
        });
        it('should show notification via service worker when available', async () => {
            await notificationService.showNotification('Test Title', { body: 'Test Body' });
            expect(mockServiceWorkerRegistration.showNotification).toHaveBeenCalledWith('Test Title', expect.objectContaining({
                body: 'Test Body',
                icon: '/icon-192x192.png',
                badge: '/icon-192x192.png'
            }));
        });
        it('should fallback to regular notification when service worker unavailable', async () => {
            navigator.serviceWorker.getRegistration = vi.fn().mockResolvedValue(null);
            await notificationService.showNotification('Test Title', { body: 'Test Body' });
            expect(global.Notification).toHaveBeenCalledWith('Test Title', { body: 'Test Body' });
        });
        it('should not show notification when permission not granted', async () => {
            global.Notification.permission = 'denied';
            await notificationService.showNotification('Test Title');
            expect(mockServiceWorkerRegistration.showNotification).not.toHaveBeenCalled();
            expect(global.Notification).not.toHaveBeenCalled();
        });
        it('should not show notification when not supported', async () => {
            // @ts-ignore
            delete navigator.serviceWorker;
            await notificationService.showNotification('Test Title');
            expect(mockServiceWorkerRegistration.showNotification).not.toHaveBeenCalled();
            expect(global.Notification).not.toHaveBeenCalled();
        });
    });
});
