import ImageKit from "@imagekit/nodejs";
import { config } from "../config/config.js";

// ImageKit client
const client = new ImageKit({
  privateKey: config.IMAGEKIT_KEY,
});

// Upload image buffer to ImageKit
export async function uploadFile({ buffer, fileName, folder = "snitch" }) {
  return client.files.upload({
    file: await ImageKit.toFile(buffer),
    fileName,
    folder,
  });
}
