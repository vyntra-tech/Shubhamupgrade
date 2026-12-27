"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectToDatabase = connectToDatabase;
exports.disconnectDatabase = disconnectDatabase;
const mongoose_1 = __importDefault(require("mongoose"));
const env_js_1 = require("./env.js");
let isConnected = false;
let pendingConnection = null;
async function connectToDatabase(overrideUri) {
    const uri = overrideUri || env_js_1.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI is not configured.");
    }
    if (isConnected && mongoose_1.default.connection.readyState === 1) {
        return mongoose_1.default;
    }
    if (pendingConnection) {
        return pendingConnection;
    }
    mongoose_1.default.set("strictQuery", true);
    pendingConnection = (async () => {
        try {
            await mongoose_1.default.connect(uri, {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 8000,
                ...(uri.startsWith("mongodb+srv://") ? { family: 4 } : {}),
            });
            isConnected = true;
            return mongoose_1.default;
        }
        finally {
            pendingConnection = null;
        }
    })();
    return pendingConnection;
}
async function disconnectDatabase() {
    if (mongoose_1.default.connection.readyState !== 0) {
        await mongoose_1.default.disconnect();
    }
    isConnected = false;
}
