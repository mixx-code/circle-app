import { useWebSocket } from '@/hooks/useWebSocket';

export const ConnectionTest = () => {
    const { isConnected, connectionError, connect, disconnect, newThreads } = useWebSocket();

    const testConnection = () => {
        console.log('Testing WebSocket connection...');
        console.log('Is Connected:', isConnected);
        console.log('Connection Error:', connectionError);
        console.log('New Threads:', newThreads);
        
        // Test manual connection
        if (!isConnected) {
            connect();
        }
    };

    return (
        <div className="fixed bottom-4 right-4 z-50 bg-gray-800 text-white p-4 rounded-lg">
            <h3 className="font-bold mb-2">WebSocket Debug</h3>
            <div>Status: {isConnected ? '✅ Connected' : '❌ Disconnected'}</div>
            {connectionError && <div>Error: {connectionError}</div>}
            <div>New Threads: {newThreads.length}</div>
            <button 
                onClick={testConnection}
                className="mt-2 bg-blue-500 px-3 py-1 rounded text-sm"
            >
                Test Connection
            </button>
        </div>
    );
};