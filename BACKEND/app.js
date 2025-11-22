import express from 'express';
import dotenv from "dotenv";
dotenv.config();
import morgan from 'morgan';
import Database from './DB/db.js';
import userRoutes from './Routes/user.routes.js';
import projectRoutes from './Routes/project.routes.js';
import cookieParser from 'cookie-parser'; 
import cors from 'cors';
import chatRoutes from './Routes/chat.routes.js';

Database.connect();

const app = express();

app.use(cors({
  origin: true,
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/api', chatRoutes); // so endpoint will be POST /api/chat


app.use('/users', userRoutes);
app.use('/projects', projectRoutes);

app.get('/', (req, res) => res.send('Hello World!'));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`✅ Server running on http://localhost:${port}`));

export default app;
