import 'dotenv/config';
import express from "express";

import storeSongRoutes from './modules/store-songs/store-songs.routes.js'

const app = express();

app.use(express.json());
app.use("/store", storeSongRoutes)

export default app;
