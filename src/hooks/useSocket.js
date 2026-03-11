import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000';

/**
 * Custom hook to manage the Socket.io client connection.
 * Connects on mount, joins the "feed" room and a user-specific room
 * for personal notifications, and disconnects on unmount.
 *
 * Uses useState (not useRef) so that when the socket is created it triggers
 * a re-render, allowing consuming components to register event listeners.
 *
 * @param {string} [userId] - The logged-in user's ID (for personal notifications)
 * @returns {object} socket - the Socket.io client instance
 */
const useSocket = (userId) => {
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        // Connect to the Socket.io server
        const newSocket = io(SOCKET_URL, {
            withCredentials: true,
            transports: ['websocket', 'polling'],
        });

        newSocket.on('connect', () => {
            console.log('🔌 Socket connected:', newSocket.id);
            // Join the global feed room
            newSocket.emit('join_feed');
            // Join user-specific room for notifications
            if (userId) {
                newSocket.emit('join_user_room', userId);
            }
        });

        newSocket.on('disconnect', () => {
            console.log('🔌 Socket disconnected');
        });

        setSocket(newSocket);

        // Cleanup on unmount
        return () => {
            newSocket.disconnect();
            setSocket(null);
        };
    }, [userId]);

    return socket;
};

export default useSocket;

