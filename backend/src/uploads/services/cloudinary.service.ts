

import { Injectable } from "@nestjs/common";
import { v2 as cloudinary } from "cloudinary";

import { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";

import toStream from "buffer-to-stream";

@Injectable()
export class CloudinaryService {
    async uploadFile(file: Express.Multer.File): Promise<UploadApiResponse | UploadApiErrorResponse> {
        return new Promise((resolve, reject) => {
            const upload = cloudinary.uploader.upload_stream((error, result) => {
                if (error) return reject(error);
                // Check if result is undefined to satisfy TypeScript
                if (!result) {
                    return reject(new Error("Cloudinary upload result is undefined"));
                }
                resolve(result)
            })
            toStream(file.buffer).pipe(upload);
        })
    }

    async uploadMultiple(files: Express.Multer.File[]) {
        const uploadPromises = files.map(file => this.uploadFile(file));
        return Promise.all(uploadPromises);
    }

    async deleteFiles(public_ids: string[]) {
        return new Promise((resolve, reject) => {
            cloudinary.api.delete_resources(public_ids, (error, result) => {
                if (error) return reject(error);
                resolve(result);
            })
        })
    }
}