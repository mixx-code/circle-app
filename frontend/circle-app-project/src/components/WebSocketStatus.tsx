import { useWebSocket } from '@/hooks/useWebSocket';

export const WebSocketStatus = () => {
    const { isConnected, connectionError, connect, disconnect } = useWebSocket();

    return (
        <div className="fixed top-4 right-4 z-50">
            <div className={`
                px-4 py-2 rounded-lg shadow-lg text-white text-sm font-medium
                ${isConnected ? 'bg-green-500' : 'bg-red-500'}
            `}>
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-300' : 'bg-red-300'}`}></div>
                    <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
                    {!isConnected && (
                        <button 
                            onClick={connect}
                            className="ml-2 bg-white text-red-500 px-2 py-1 rounded text-xs"
                        >
                            Reconnect
                        </button>
                    )}
                    {isConnected && (
                        <button 
                            onClick={disconnect}
                            className="ml-2 bg-white text-green-500 px-2 py-1 rounded text-xs"
                        >
                            Disconnect
                        </button>
                    )}
                </div>
                {connectionError && (
                    <div className="mt-1 text-xs bg-red-600 px-2 py-1 rounded">
                        {connectionError}
                    </div>
                )}
            </div>
        </div>
    );
};