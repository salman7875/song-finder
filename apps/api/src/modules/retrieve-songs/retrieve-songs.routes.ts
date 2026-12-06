import express from 'express'
import { retrieveSongController } from './retrieve-songs.controllers.js'

const router = express.Router()

router.get("/", retrieveSongController.retrieveSongs)

export default router