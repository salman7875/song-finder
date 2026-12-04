import express from "express";
import { storeSongController } from "./store-songs.controllers";

const router = express.Router();

router.post('/', storeSongController.uploadSong);
router.post('/url', storeSongController.getUploadUrl);

export default router;