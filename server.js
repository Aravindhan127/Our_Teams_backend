require('@babel/register');

/* eslint-disable no-console */
const dotenv = require('dotenv');
const http = require('http');
const app = require('./app');
const express = require("express");
const path = require("path");

const serverMain = http.createServer(app);
const webhookRoutes = require('./src/routes/whatsappwebhook_routes');
const whatsappRoutes = require('./src/routes/whatsapp.routes');

app.use('/api/whatsapp', whatsappRoutes);
app.use("/webhook/whatsapp", webhookRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const socketIO = require('socket.io');
const io = socketIO(serverMain, {
    cors: {
        origin: '*',
    }
});
global.io = io;

const socketStatus = require("./socketStatus");

io.on("connection", socket => {
    console.log("Client connected:", socket.id);
    socketStatus.connectedSocketId = true;

    socket.emit("ws_status", { status: "connected" });

    socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id);
        socketStatus.connectedSocketId = false;
    });
});


require('./src/socket/index');



app.use('/public', express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, path) => {
        if (path.endsWith('.svg')) {
            res.setHeader('Content-Type', 'image/svg+xml');
        }
    },
}));

// Setup an express server and define port to listen all incoming requests for this application
const setUpExpress = () => {
    dotenv.config({ path: '.env' });
    const port = process.env.APP_PORT || 4003;
    const server = serverMain.listen(port, () => {
        console.log(`App running on port ${port}...`);
    });
};
setUpExpress()
