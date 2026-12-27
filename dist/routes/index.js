"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_js_1 = __importDefault(require("./auth.routes.js"));
const public_routes_js_1 = __importDefault(require("./public.routes.js"));
const admin_routes_js_1 = __importDefault(require("./admin.routes.js"));
const apiRouter = (0, express_1.Router)();
apiRouter.use("/auth", auth_routes_js_1.default);
apiRouter.use("/admin", admin_routes_js_1.default);
apiRouter.use("/", public_routes_js_1.default);
exports.default = apiRouter;
