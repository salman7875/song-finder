import type { Request, Response } from "express";

const uploadSong = async (req: Request, res: Response) => {
  try {
  } catch (err) {
    res
      .status(500)
      .json({
        success: false,
        error: err,
      });
  }
};
