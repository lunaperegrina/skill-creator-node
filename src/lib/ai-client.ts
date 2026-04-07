import type { AIConfig } from "../types";
import { getProvider } from "./providers";

const AI_CONFIG_KEY = "skill-creator-ai-config";

const SYSTEM_PROMPT = `You are a technical writer that creates SKILL.md files for AI coding assistants like opencode, Claude, Cursor, etc.

Given the following skill definitions, libraries, and guidelines provided by the user, generate a clean, well-structured SKILL.md markdown file.

Rules:
- Use proper markdown formatting with headers, bullet points, code blocks where appropriate
- Organize content by category if categories are provided
- For each library mentioned, include specific usage guidelines
- Keep the tone direct and instructional
- Do not add fluff or filler content
- The output should be immediately usable as a SKILL.md file`;

export function saveAIConfig(config: AIConfig): void {
	try {
		localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(config));
	} catch {
		// storage unavailable
	}
}

export function loadAIConfig(): AIConfig | null {
	try {
		const raw = localStorage.getItem(AI_CONFIG_KEY);
		if (!raw) return null;
		return JSON.parse(raw) as AIConfig;
	} catch {
		return null;
	}
}

export async function generateWithAI(
	skillContents: string[],
	config: AIConfig,
): Promise<string> {
	const provider = getProvider(config.provider);
	if (!provider) throw new Error("Provider not found");

	const stored = localStorage.getItem("skill-creator-ai-config");
	const customBaseUrl = stored
		? (JSON.parse(stored) as Record<string, unknown>).customBaseUrl
		: undefined;
	const baseUrl = provider.custom
		? (customBaseUrl as string) || provider.baseUrl
		: provider.baseUrl;

	if (!baseUrl) throw new Error("Base URL not configured");

	const userContent = skillContents.join("\n\n---\n\n");

	const response = await fetch(`${baseUrl}/chat/completions`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${config.apiKey}`,
			...(config.provider === "anthropic"
				? { "anthropic-version": "2023-06-01" }
				: {}),
		},
		body: JSON.stringify({
			model: config.model,
			messages: [
				{ role: "system", content: SYSTEM_PROMPT },
				{ role: "user", content: userContent },
			],
			temperature: 0.4,
			max_tokens: 4096,
		}),
	});

	if (!response.ok) {
		const err = await response.text();
		throw new Error(`AI API error (${response.status}): ${err}`);
	}

	const data = await response.json();
	return data.choices?.[0]?.message?.content || "";
}
