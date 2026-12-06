import 'dotenv/config';
import express from "express";

import storeSongRoutes from './modules/store-songs/store-songs.routes.js'
import retrieveSongRoutes from './modules/retrieve-songs/retrieve-songs.routes.js'


const app = express();
app.use(express.json());

app.use("/store", storeSongRoutes)
app.use("/retrieve", retrieveSongRoutes)

export default app;
