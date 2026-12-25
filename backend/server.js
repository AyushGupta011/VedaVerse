import express from "express"
import cors from "cors";
import dotenv from "dotenv";
import connectDb from "./db/db.js";
import cookieParser from "cookie-parser";
import userRoute from "./routes/UserRoute.js";
import { seedAstrologers } from "./data/astrologersData.js";
import AstrologerRoute from "./routes/AstrologerRoute.js";
import ChatRoute from "./routes/ChatRoute.js";
import PaymentRoute from "./routes/PaymentRoute.js";
import KundaliRoute from "./routes/KundaliRoute.js";
import CallRoute from "./routes/CallRoute.js";
import multer from "multer";
import helmet from "helmet";
import http from "http";
import {Server} from "socket.io";
import path from "path";
import { initializeAiWorker } from "./queues/aiQueue.js";
dotenv.config();
// connectDb();
// seedAstrologers();


const app= express();
const PORT=process.env.PORT;
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 5e6,
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
  }
});

app.use(cors(
    {
        origin:process.env.CLIENT_URL || "http://localhost:5173",
        credentials:true,
        methods: "GET,POST,PUT,PATCH,DELETE",
  allowedHeaders: "Content-Type,Authorization",
    }
));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(helmet());
// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_chat', (chatId) => {
    if (!chatId) return;
    const room = String(chatId);
    socket.join(room);
    console.log(`Socket ${socket.id} joined chat: ${room}`);
  });
  
// socket.on("typing", ({ chatId }) => {
//  io.to(chatId).emit('typing', { chatId, done: true });
// });

  // socket.on('send_message', (data) => {
  //   io.to(data.chatId).emit('receive_message', data);
  // });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// Initialize background workers
initializeAiWorker(io);


app.use("/api/auth",userRoute);
app.use("/astrologers",AstrologerRoute);
app.use("/chat",ChatRoute);
app.use("/api/payments",PaymentRoute);
app.use("/api/kundali", KundaliRoute);
app.use("/api/calls", CallRoute);

app.get("/",(req,res)=>{

    res.send("Hello World");

})

const startServer = async () => {
  await connectDb();   // WAIT for DB before starting server

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};
startServer();