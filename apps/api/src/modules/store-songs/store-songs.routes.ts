import express from "express";
import { storeSongController } from "./store-songs.controllers";

const router = express.Router();

router.get("/", (req, res) => {
    res.status(200).send("DonE")
})
router.post('/', storeSongController.uploadSong);
router.post('/url', storeSongController.getUploadUrl);

export default router;