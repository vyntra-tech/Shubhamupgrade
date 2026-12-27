"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AI_MODULE_CATALOG = void 0;
exports.getAvailableAiModules = getAvailableAiModules;
const index_js_1 = require("../models/index.js");
const bootstrap_service_js_1 = require("./bootstrap.service.js");
exports.AI_MODULE_CATALOG = [
    {
        key: "resumeBuilder",
        title: "AI Resume Builder",
        description: "Generate ATS-friendly tech resumes tailored to target internships and roles.",
    },
    {
        key: "atsChecker",
        title: "ATS Resume Checker",
        description: "Analyze keyword alignment and formatting readiness against job descriptions.",
    },
    {
        key: "coverLetter",
        title: "Cover Letter Generator",
        description: "Draft concise, role-specific cover letters grounded in your real projects.",
    },
    {
        key: "interviewPrep",
        title: "Interview Question Generator",
        description: "Practice company-style technical and behavioral interview questions.",
    },
    {
        key: "roadmapGenerator",
        title: "Career Roadmap Generator",
        description: "Create week-by-week learning plans for target engineering skills.",
    },
    {
        key: "linkedinBio",
        title: "LinkedIn Bio Generator",
        description: "Craft clear, recruiter-searchable LinkedIn headlines and about sections.",
    },
    {
        key: "githubReadme",
        title: "GitHub README Generator",
        description: "Structure clean project documentation and developer profile READMEs.",
    },
    {
        key: "codeGenius",
        title: "CodeGenius Assistant",
        description: "Interactive code review, debugging explanations, and study partner.",
    },
];
async function getAvailableAiModules() {
    const configured = (0, bootstrap_service_js_1.isAiProviderConfigured)();
    const settings = await index_js_1.IntegrationSettingsModel.findOne({ singletonKey: "primary" }).lean();
    const enabled = configured && Boolean(settings?.aiToolsEnabled);
    return {
        configured,
        enabled,
        modules: exports.AI_MODULE_CATALOG.map((m) => ({
            ...m,
            active: enabled && Boolean(settings?.aiModules?.[m.key]),
        })),
    };
}
