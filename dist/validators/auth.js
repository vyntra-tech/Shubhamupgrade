"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.accountUpdateSchema = exports.adminLoginSchema = void 0;
const zod_1 = require("zod");
exports.adminLoginSchema = zod_1.z.object({
    email: zod_1.z.string().trim().toLowerCase().email("Valid email is required"),
    password: zod_1.z.string().min(1, "Password is required"),
});
exports.accountUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2).max(100),
    email: zod_1.z.string().trim().toLowerCase().email("Valid email is required"),
    currentPassword: zod_1.z.string().min(1, "Current password is required to make changes"),
    newPassword: zod_1.z
        .string()
        .min(8, "New password must be at least 8 characters")
        .max(100)
        .optional()
        .or(zod_1.z.literal("")),
});
