import { PaginationMeta } from "./pagination-interface.meta";


export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    meta?: PaginationMeta;

}