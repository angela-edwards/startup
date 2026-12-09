import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const MultiplayerContext = createContext(null);

export function MultiplayerProvider({ children }) {
    const navigate = useNavigate();

    const socketRef = useRef(null);

    const [connectionStatus, setConnectionStatus] = useState('connecting');
    const [room, setRoom] = useState(null);
    const [roomError, setRoomError] = useState('');

    const [playerId] = useState(() => {
        let savedId = localStorage.getItem('dtPlayerId');
         if (!savedId) {
            savedId = Date.now().toString() + Math.random().toString(36).slice(2);
            localStorage.setItem('dtPlayerId', savedId);
        }

        return savedId;
    });

    const [playerName] = useState(() => {
        return localStorage.getItem('userName') || 'Player';
    });

    // connect to the multiplayer server
    useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

        socketRef.current = socket;

        socket.onopen = () => {
            console.log('Connected to multiplayer server');
            setConnectionStatus('connected');
        };

        socket.onmessage = (event) => {
            console.log('Received from server:', event.data);

            const message = JSON.parse(event.data);

            if (message.type === 'roomUpdate') {
                setRoom(message);
                setRoomError('');
            }

            else if (message.type === 'roomError') {
                setRoomError(message.message);
            }

            else if (message.type === 'storyStarted') {
                navigate(`/story?mode=multiplayer&room=${message.roomCode}`);
            }
        };

        socket.onclose = () => {
            setConnectionStatus('disconnected');
        };

        socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };

        return () => {
            socket.close();
            socketRef.current = null;
        };
    }, [navigate]);

    // send a message to the server
    function sendRoomMessage(message) {
        const socket = socketRef.current;

        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify(message));
        } else {
            setRoomError('Not connected to multiplayer server.');
        }
    }

    // share multiplayer information with other components
    const value = {
        connectionStatus,
        room,
        setRoom,
        roomError,
        setRoomError,
        playerId,
        playerName,
        sendRoomMessage
    };

    return (
        <MultiplayerContext.Provider value={value}>
            {children}
        </MultiplayerContext.Provider>
    );
}

// Allows components to access multiplayer information
export function useMultiplayer() {
    return useContext(MultiplayerContext);
}