import { Prisma } from '@prisma/client';
import {
    HttpException,
    InternalServerErrorException,
    NotFoundException
} from '@nestjs/common';

export const handleErrors = (error: any) => {
    // 1. If it's already a NestJS HttpException, just re-throw it
    if (error instanceof HttpException) {
        throw error;
    }

    // 2. Handle Prisma Specific Errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        switch (error.code) {
            case 'P2025': // "An operation failed because it depends on one or more records that were required but not found"
                throw new NotFoundException('The requested record was not found.');
            case 'P2002': // Unique constraint failed
                throw new InternalServerErrorException('A record with this value already exists.');
            // Add more cases as needed
        }
    }

    // 3. Fallback for everything else
    // Do NOT pass error.message here in production to avoid leaking system info
    throw new InternalServerErrorException('An unexpected error occurred on the server.');
}


export const extractPublicIdsOfCloudinary = (url: string): string => {
    const value = url.split("/").pop();
    return value ?? "";
}

