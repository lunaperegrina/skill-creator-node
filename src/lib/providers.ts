import type { AIProvider } from "../types";

export const providers: AIProvider[] = [
	{
		id: "openai",
		name: "OpenAI",
		baseUrl: "https://api.openai.com/v1",
		models: [
			{ id: "gpt-4o", name: "GPT-4o" },
			{ id: "gpt-4o-mini", name: "GPT-4o Mini" },
			{ id: "gpt-4-turbo", name: "GPT-4 Turbo" },
			{ id: "o1", name: "o1" },
		],
	},
	{
		id: "anthropic",
		name: "Anthropic",
		baseUrl: "https://api.anthropic.com/v1",
		models: [
			{ id: "claude-sonnet-4-20250514", name: "Claude Sonnet 4" },
			{ id: "claude-haiku-4-20250514", name: "Claude Haiku 4" },
		],
	},
	{
		id: "gemini",
		name: "Gemini",
		baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
		models: [
			{ id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
			{ id: "gemini-2.5-flash", name: "Gemini 2.5 Flash" },
		],
	},
	{
		id: "ziphu",
		name: "Ziphu AI",
		baseUrl: "",
		models: [],
		custom: true,
	},
	{
		id: "proai",
		name: "Pro AI",
		baseUrl: "",
		models: [],
		custom: true,
	},
];

export function getProvider(id: string): AIProvider | undefined {
	return providers.find((p) => p.id === id);
}

export function getProviderModels(providerId: string) {
	const provider = getProvider(providerId);
	return provider?.models ?? [];
}
