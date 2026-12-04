import type { Request, Response } from "express";
import { generateSignedUrl } from "../../libs/signed-url.js";
import { createObjectCommand, getObjectCommand } from "../../libs/object.js";

const getUploadUrl = async (req: Request, res: Response) => {
  try {
    const { filename, fileType } = req.body;
    const s3Key = `uploads/${Date.now()}/${filename}`;
    const cmd = createObjectCommand({
      bucketName: "my-bucket",
      key: s3Key,
      contentType: fileType,
    });
    let uploadUrl = await generateSignedUrl(cmd);

    if (process.env.NODE_ENV !== "production" && process.env.AWS_ENDPOINT_URL) {
      uploadUrl = uploadUrl.replace(
        "http://floci:4566",
        `http://localhost:${process.env.PORT}`,
      );
    }

    res.status(200).json({
      success: true,
      message: "Signed Url Generated",
      data: { url: uploadUrl, key: s3Key },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err,
    });
  }
};

const uploadSong = async (req: Request, res: Response) => {
  try {
    const { key, filename } = req.body;
    const cmd = await getObjectCommand({ bucketName: "my-bucket", key });
    const signedUrl = await generateSignedUrl(cmd);
    res
      .status(200)
      .json({
        success: true,
        message: "Signed Url generated!",
        data: { url: signedUrl },
      });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err,
    });
  }
};

export const storeSongController = { getUploadUrl, uploadSong };
