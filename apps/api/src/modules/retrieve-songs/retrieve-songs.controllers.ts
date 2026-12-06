import type { Request, Response } from "express";

const retrieveSongs = async (req: Request, res: Response) => {
    try {
        
    } catch (error) {
        res.status(500).json({ success: false, message: error })
    }
}

export const retrieveSongController = { retrieveSongs } 