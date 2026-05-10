import { useEffect, useState } from 'react';
import { networkService } from '../services/networkService';
/**
 * React hook for network status detection
 */
export const useNetworkStatus = () => {
    const [isOnline, setIsOnline] = useState(networkService.getStatus());
    const [isConnecting, setIsConnecting] = useState(false);
    useEffect(() => {
        // Subscribe to network status changes
        const unsubscribe = networkService.addListener((online) => {
            setIsOnline(online);
            if (online) {
                // Test actual connectivity when browser says we're online
                setIsConnecting(true);
                networkService.testConnectivity().finally(() => {
                    setIsConnecting(false);
                });
            }
        });
        // Test initial connectivity
        if (isOnline) {
            setIsConnecting(true);
            networkService.testConnectivity().finally(() => {
                setIsConnecting(false);
            });
        }
        return unsubscribe;
    }, [isOnline]);
    return {
        isOnline,
        isConnecting,
        statusMessage: networkService.getStatusMessage(),
        shouldShowOfflineIndicator: networkService.shouldShowOfflineIndicator(),
        testConnectivity: () => networkService.testConnectivity(),
        scheduleRetry: (callback, delay) => networkService.scheduleRetry(callback, delay)
    };
};
