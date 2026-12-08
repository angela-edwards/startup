const { WebSocketServer, WebSocket } = require('ws');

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
            console.log('received message:', data.toString());
            // forward msgs to everyone but sender
            socketServer.clients.forEach((client) => {
                if (
                    client !== socket && client.readyState === WebSocket.OPEN
                ) {
                    client.send(data.toString());
                }
            });
        });

        // respond to pong msgs
        socket.on('pong', () => {
            socket.isAlive = true;
        });

        // listen for disconnections
        socket.on('close', () => {
            console.log('a user disconnected');
        });
    });

    // check if connections are still alive
    setInterval(() => {
        socketServer.clients.forEach((client) => {
            if (client.isAlive === false) {
                return client.terminate();
            }
            client.isAlive = false;
            client.ping();
        });
    }, 10000);
}

module.exports = { peerProxy };