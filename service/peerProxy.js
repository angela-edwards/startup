const { WebSocketServer, WebSocket } = require('ws');
const rooms = new Map();

// generate six-character room code
function generateRoomCode(){
    const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';

    for (let i = 0; i < 6; i++) {
        code += characters[Math.floor(Math.random() * characters.length)];
    }

    return code;
}

// send msg to one player
function sendMessage(socket, message) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(message));
    }
}

// send current room info to everyone inside
function updateRoom(room) {
    const message = {
        type: 'roomUpdate',
        roomCode: room.code,
        hostId: room.hostId,
        players: Array.from(room.players.values()).map((player) => ({
            id: player.id,
            name: player.name
        })),
        started: room.started,
        currentScene: room.currentScene,
        visitedScenes: room.visitedScenes
    };

    room.players.forEach((player) => {
        sendMessage(player.socket, message);
    });
}

//remove player from room
function removePlayer(socket) {
    const roomCode = socket.roomCode;

    if (!roomCode) {
        return;
    }

    const room = rooms.get(roomCode);
    socket.roomCode = null;

    if (!room) {
        return;
    }

    room.players.delete(socket.playerId);

    // delete room if no one left
    if (room.players.size === 0) {
        rooms.delete(roomCode);
        return;
    }

    // transfer host if host leaves
    if (room.hostId === socket.playerId) {
        room.hostId = room.players.keys().next().value;
    }

    updateRoom(room);
}

// handle incoming msgs
function handleMessage(socket, message) {
    const { type } = message;

    console.log('received message type:', type);
    console.log('player ID:', socket.playerId);
    console.log('room code:', socket.roomCode);

    if (type === 'createRoom') {
        // remove player from any previous room
        removePlayer(socket);

        const playerId = message.playerId;
        const playerName = message.name || 'Player';

        if (!playerId) {
            sendMessage(socket, {
                type: 'roomError',
                message: 'Unable to identify player.'
            });
            return;
        }

        let roomCode = generateRoomCode();

        // make sure code is unique
        while (rooms.has(roomCode)) {
            roomCode = generateRoomCode();
        }

        const room = {
            code: roomCode,
            hostId: playerId,
            players: new Map(),
            started: false,
            currentScene: 'beginning',
            visitedScenes: ['beginning']
        };

        room.players.set(playerId, {
            id: playerId,
            name: playerName,
            socket
        });

        rooms.set(roomCode, room);

        socket.playerId = playerId;
        socket.roomCode = roomCode;

        updateRoom(room);
    }

    else if (type === 'joinRoom') {
        removePlayer(socket);

        const playerId = message.playerId;
        const playerName = message.name || 'Player';
        const roomCode = (message.roomCode || '').toUpperCase();

        const room = rooms.get(roomCode);

        if (!playerId) {
            sendMessage(socket, {
                type: 'roomError',
                message: 'Unable to identify player.'
            });
            return;
        }

        if (!room) {
            sendMessage(socket, {
                type: 'roomError',
                message: 'Room not found. check code and try again.'
            });
            return;
        }

        if (room.started) {
            sendMessage(socket, {
                type: 'roomError',
                message: 'This story has already started.'
            });
            return;
        }

        // avoid duplicate entries
        if (room.players.has(playerId)) {
            sendMessage(socket, {
                type: 'roomError',
                message: "You're already in this room."
            });
            return;
        }

        room.players.set(playerId, {
            id: playerId,
            name: playerName,
            socket: socket
        });

        socket.playerId = playerId;
        socket.roomCode = roomCode;

        updateRoom(room);
    }

    else if (type === 'leaveRoom') {
        removePlayer(socket);
    }

    else if (type === 'startStory') {
        const room = rooms.get(socket.roomCode);

        if (!room) {
            return
        }

        // only host can start story
        if (room.hostId !== socket.playerId) {
            sendMessage(socket, {
                type: 'roomError',
                message: 'only host can start story.'
            });
            return;
        }

        room.started = true;
        updateRoom(room);

        room.players.forEach((player) => {
            sendMessage(player.socket, {
                type: 'storyStarted',
                roomCode: room.code,
                currentScene: room.currentScene,
                visitedScenes: room.visitedScenes
            });
        });
    }

    else if (type === 'chooseScene') {
        const room = rooms.get(socket.roomCode);

        if (!room || !room.started) {
            return;
        }

        if (room.hostId !== socket.playerId) {
            return;
        }

        const nextScene = message.nextScene;

        // update shared scene
        room.currentScene = nextScene;

        // record scene if it hasn't been visited
        if (!room.visitedScenes.includes(nextScene)) {
            room.visitedScenes.push(nextScene);
        }

        console.log('updated current scene:', room.currentScene);

        updateRoom(room);
    }

    else if (type === 'restartStory') {
        const room = rooms.get(socket.roomCode);

        if (!room || !room.started || room.hostId !== socket.playerId) {
            return;
        }

        room.currentScene = 'beginning';
        room.visitedScenes = ['beginning'];

        updateRoom(room);
    }
}

function peerProxy(httpServer) {
    // create websocket server
    const socketServer = new WebSocketServer({
        server: httpServer,
        path: '/ws'
    });

    // listen for new connections
    socketServer.on('connection', (socket) => {
        console.log('a user connected');

        socket.isAlive = true;
        
        // listen for messages from frontend
        socket.on('message', (data) => {
            try {
                const message = JSON.parse(data.toString());
                handleMessage(socket, message);
            } catch (error) {
                console.log('invalide WebSocket message:', error.message);
            }
        });

        // respond to pong msgs
        socket.on('pong', () => {
            socket.isAlive = true;
        });

        // listen for disconnections
        socket.on('close', () => {
            console.log('a user disconnected');
            removePlayer(socket);
        });
    });

    // check if connections are still alive
    const interval = setInterval(() => {
        socketServer.clients.forEach((client) => {
            if (client.isAlive === false) {
                return client.terminate();
            }
            client.isAlive = false;
            client.ping();
        });
    }, 10000);

    socketServer.on('close', () => {
        clearInterval(interval);
    });
}

module.exports = { peerProxy };