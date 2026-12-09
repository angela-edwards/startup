import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './friends.css';

const startingFriends = [
    {
        id: 1,
        name: 'Alex',
        online: true
    },
    {
        id: 2,
        name: 'Jordan',
        online: true
    },
    {
        id: 3,
        name: 'Taylor',
        online: false
    }
];

export function Friends() {
    const [friends] = useState(startingFriends);

    const [selectedFriend, setSelectedFriend] = useState(startingFriends[0]);

    const [messageInput, setMessageInput] = useState('');

    const [messages, setMessages] = useState([
        {
            id: 1,
            friendId: 1,
            from: 'Alex',
            text: 'Hello'
        }
    ]);

    const navigate = useNavigate();

    const socketRef = useRef(null);
    const [connectionStatus, setConnectionStatus] = useState('connecting');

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

    const [room, setRoom] = useState(null);
    const [roomCodeInput, setRoomCodeInput] = useState('');
    const [roomError, setRoomError] = useState('');
    
    useEffect(() => {
        if (!selectedFriend.online) {
            return;
        }

        const timer = setInterval(() => {
            const replies = [
                'I wonder what happens next',
                'yo this is crazy'
            ];

            const randomNumber = Math.floor(Math.random() * replies.length);

            const newMessage = {
                id: Date.now(),
                friendId: selectedFriend.id,
                from: selectedFriend.name,
                text: replies[randomNumber]
            };

            setMessages(previousMessages => [
                ... previousMessages, newMessage
            ]);
        }, 15000);

        return () => clearInterval(timer);
    }, [selectedFriend]);

    useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const socket = new WebSocket(`${protocol}//${window.location.host}/ws`);

        socketRef.current = socket;

        socket.onopen = () => {
            console.log('Connected to multiplayer server');
            setConnectionStatus('connected');
        };

        socket.onmessage = (event) => {
            console.log('received from server:', event.data);
            const message = JSON.parse(event.data);

            if (message.type === 'roomUpdate') {
                setRoom(message);
                setRoomError('');
            }

            else if (message.type === 'roomError') {
                setRoomError(message.message);
            }

            else if (message.type === 'storyStarted') {
                navigate(
                    `/story?mode=multiplayer&room=${message.roomCode}`
                );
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
    

    function sendMessage(event) {
        event.preventDefault();
        if (messageInput.trim() === '') {
            return;
        }

        const newMessage = {
            id: Date.now(),
            friendId: selectedFriend.id,
            from: 'You',
            text: messageInput
        };

        setMessages(previousMessages => [
            ... previousMessages, newMessage
        ]);
        
        setMessageInput('');
    }

    function sendRoomMessage(message) {
        const socket = socketRef.current;

        console.log('sending message:', message);
        console.log('socket ready state:', socket?.readyState);

        if (socket && socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify(message));
        } else {
            setRoomError('Not connected to multiplayer server.');
            console.log('socket is not open.');
        }
    }

    function createRoom() {
        console.log('create room button clicked');
        setRoomError('');

        sendRoomMessage({
            type: 'createRoom',
            playerId: playerId,
            name: playerName
        });
    }

    function joinRoom() {
        if (roomCodeInput.trim() === '') {
            setRoomError('Please enter a room code.');
            return;
        }

        setRoomError('');

        sendRoomMessage({
            type: 'joinRoom',
            playerId: playerId,
            name: playerName,
            roomCode: roomCodeInput.trim().toUpperCase()
        });
    }

    function leaveRoom() {
        sendRoomMessage({
            type: 'leaveRoom'
        });
        
        setRoom(null);
        setRoomError('');
    }

    function startStory() {
        sendRoomMessage({
            type: 'startStory'
        });
    }

    const chatMessages = messages.filter(message => {
        return message.friendId === selectedFriend.id;
    });

    return (
        <main className="friends-page container py-4">
            <h1>Friends</h1>

            <section className ="multiplayer-lobby card p-3 mb-4">
                <h2>Multiplayer Story</h2>

                <p>play through the story together with friends!</p>

                <p>Server connection: {connectionStatus}</p>

                {room ? (
                    <div>
                        <h3>your room</h3>
                        <p>room code: <strong>{room.roomCode}</strong></p>
                        <h4>Players ({room.players.length})</h4>

                        <ul>
                            {room.players.map(player => (
                                <li key={player.id}>
                                    {player.name}
                                    {player.id === room.hostId && ' (Host)'}
                                </li>
                            ))}
                        </ul>
                        
                        {playerId === room.hostId ? (
                            <button
                                className="btn btn-primary me-2"
                                onClick={startStory}
                                disabled={room.players.length === 0}
                            >start story</button>
                        ) : (
                            <p>waiting for the host to start...</p>
                        )}
                        <button
                            onClick={leaveRoom}
                        >leave room</button>
                    </div>
                ) : (
                    <div>
                        <button
                            onClick={() => {
                                console.log('Button clicked!');
                                createRoom();
                            }}
                        >
                            Create Room
                        </button>

                        <div className="mt-3">
                            <label htmlFor="roomCodeInput">
                                join existing room
                            </label>

                            <input
                                id="roomCodeInput"
                                type="text"
                                className="form-control mt-2"
                                placeholder="Enter room code"
                                value={roomCodeInput}
                                onChange={event =>
                                    setRoomCodeInput(event.target.value)
                                }
                                maxLength={6}
                            />
                            <button
                                className="btn btn-primary mt-2"
                                onClick={joinRoom}
                                disabled={connectionStatus !== 'connected'}
                            >join room</button>
                        </div>
                    </div>
                )}
                {roomError && (
                    <p className="text-danger mt-3">{roomError}</p>
                )}
            </section>
            
            <div className='row'>
                <section className="col-md-4 mb-3">
                    <h2>your friends</h2>

                    <div className="list-group">
                        {friends.map(friend => (
                            <button
                                key={friend.id}
                                className={'list-group-item list-group-item-action' + (selectedFriend.id === friend.id ? ' active ' : '')}
                                onClick={() => setSelectedFriend(friend)}
                            >
                                {friend.name}
                                <span className="ms-2">{friend.online ? 'Online' : 'OFfline'}</span>
                            </button>
                        ))}
                    </div>
                </section>
            
                <section className="col-md-8">
                    <h2>Chat with {selectedFriend.name}</h2>

                    <div className="chat-messages">
                        {chatMessages.map(message => (
                            <div 
                                key={message.id} 
                                className="chat-message"
                            >
                                <strong>{message.from}: </strong>
                                {message.text}
                            </div>
                        ))}
                    </div>

                    {!selectedFriend.online && (
                        <p>this friend is offline.</p>
                    )}

                    <form onSubmit={sendMessage}>
                        <label htmlFor="messageInput">your message</label>

                        <input
                            id="messageInput"
                            type="text"
                            className="form-control"
                            value={messageInput}
                            onChange={event => setMessageInput(event.target.value)
                            }
                            placeholder="write a message..."
                        />

                        <button
                            type="submit"
                            className="btn btn-primary mt-2"
                        >send</button>
                    </form>
                </section>
            </div>
            <p className="mt-3">multiplayer is simulated for this page</p>

            <Link to="/menu" className="btn btn-secondary">return to menu</Link>

        </main>
    );
}