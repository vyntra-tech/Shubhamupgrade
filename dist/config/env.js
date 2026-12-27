"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
const candidatePaths = [
    node_path_1.default.resolve(process.cwd(), ".env"),
    node_path_1.default.resolve(process.cwd(), ".env.local"),
    node_path_1.default.resolve(process.cwd(), "../.env"),
    node_path_1.default.resolve(process.cwd(), "../.env.local"),
];
for (const envPath of candidatePaths) {
    if (node_fs_1.default.existsSync(envPath)) {
        dotenv_1.default.config({ path: envPath, override: false });
    }
}
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(["development", "test", "production"]).default("development"),
    PORT: zod_1.z.coerce.number().int().min(1).max(65535).default(5000),
    CLIENT_URL: zod_1.z.string().default("http://localhost:5173"),
    PUBLIC_SITE_URL: zod_1.z.string().default("http://localhost:5173"),
    MONGODB_URI: zod_1.z.string().min(1, "MONGODB_URI is required"),
    AUTH_SECRET: zod_1.z
        .string()
        .min(16, "AUTH_SECRET must be at least 16 characters")
        .default(process.env.NODE_ENV === "test"
        ? "test-only-auth-secret-minimum-32-chars"
        : ""),
});
const parsed = envSchema.safeParse({
    ...process.env,
    PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL ||
        process.env.CLIENT_URL ||
        "http://localhost:5173",
});
if (!parsed.success && process.env.NODE_ENV !== "test") {
    console.error("Invalid server environment configuration:", parsed.error.flatten().fieldErrors);
    throw new Error("Server startup aborted due to invalid environment variables.");
}
exports.env = parsed.success
    ? parsed.data
    : {
        NODE_ENV: "test",
        PORT: 5000,
        CLIENT_URL: "http://localhost:5173",
        PUBLIC_SITE_URL: "http://localhost:5173",
        MONGODB_URI: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/shubham_upgrade_test",
        AUTH_SECRET: process.env.AUTH_SECRET || "test-only-auth-secret-minimum-32-chars",
    };
