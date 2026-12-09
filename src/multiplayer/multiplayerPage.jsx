import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMultiplayer } from './multiplayer';
import './multiplayer.css';

export function Multiplayer() {
    const {
        connectionStatus,
        room,
        setRoom,
        roomError,
        setRoomError,
        playerId,
        playerName,
        sendRoomMessage
    } = useMultiplayer();

    const [roomCodeInput, setRoomCodeInput] = useState('');

    // Create a new room
    function createRoom() {
        setRoomError('');

        sendRoomMessage({
            type: 'createRoom',
            playerId: playerId,
            name: playerName
        });
    }

    // Join an existing room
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

    // Leave the current room
    function leaveRoom() {
        sendRoomMessage({
            type: 'leaveRoom'
        });

        setRoom(null);
        setRoomError('');
    }

    // Start the story (host only)
    function startStory() {
        sendRoomMessage({
            type: 'startStory'
        });
    }

    return (
        <main className="multiplayer-page">
            <div className="multiplayer-container">

                <header className="multiplayer-header">
                    <h1>multiplayer</h1>
                    <p>play through the story together with friends!</p>
                </header>

                <section className="multiplayer-section">

                    <h2>play together</h2>

                    <p className="connection-status">
                        server connection: {connectionStatus}
                    </p>

                    {room ? (
                        <div>
                            <div className="room-info">
                                <h3>your room</h3>

                                <p>share this code with your friends:</p>

                                <div className="room-code">
                                    {room.roomCode}
                                </div>
                            </div>

                            <h3>Players ({room.players.length})</h3>

                            <div className="player-list">
                                {room.players.map(player => (
                                    <div
                                        className="player-item"
                                        key={player.id}
                                    >
                                        <span className="player-name">
                                            {player.name}
                                        </span>

                                        <span className="player-status">
                                            {player.id === room.hostId
                                                ? 'Host'
                                                : 'Player'}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="lobby-actions">

                                {playerId === room.hostId ? (
                                    <button
                                        className="game-button gold-button"
                                        onClick={startStory}
                                        disabled={room.players.length < 1}
                                    >
                                        start story
                                    </button>
                                ) : (
                                    <p>
                                        waiting for the host to start...
                                    </p>
                                )}

                                <button
                                    className="game-button primary-button"
                                    onClick={leaveRoom}
                                >
                                    leave room
                                </button>

                            </div>
                        </div>
                    ) : (
                        <div>
                            <div className="room-actions">
                                <button
                                    className="game-button gold-button"
                                    onClick={createRoom}
                                    disabled={connectionStatus !== 'connected'}
                                >
                                    create new room
                                </button>
                            </div>

                            <div className="room-join">
                                <h3>join a room</h3>

                                <p>
                                    Enter room code below to join
                                    your friends.
                                </p>

                                <div className="room-actions">
                                    <input
                                        type="text"
                                        className="room-input"
                                        placeholder="Enter room code"
                                        value={roomCodeInput}
                                        onChange={event =>
                                            setRoomCodeInput(
                                                event.target.value
                                            )
                                        }
                                        maxLength={6}
                                    />

                                    <button
                                        className="game-button primary-button"
                                        onClick={joinRoom}
                                        disabled={connectionStatus !== 'connected'}
                                    >
                                        Join Room
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {roomError && (
                        <p className="room-error">
                            {roomError}
                        </p>
                    )}

                </section>

                <div className="multiplayer-footer">
                    <Link to="/menu" className="game-button primary-button">
                        return to menu
                    </Link>
                </div>

            </div>
        </main>
    );
}
