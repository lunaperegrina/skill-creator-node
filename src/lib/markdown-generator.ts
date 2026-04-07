import type { Edge, Node } from "@xyflow/react";
import type {
	AIConfig,
	CategoryNodeData,
	OutputNodeData,
	SkillNodeData,
} from "../types";
import { generateWithAI } from "./ai-client";

interface SkillEntry {
	name: string;
	content: string;
	libraries: string[];
	category?: string;
}

function collectConnectedSkills(
	outputNodeId: string,
	nodes: Node[],
	edges: Edge[],
): SkillEntry[] {
	const entries: SkillEntry[] = [];

	const directSources = edges
		.filter((e) => e.target === outputNodeId)
		.map((e) => e.source);

	for (const sourceId of directSources) {
		const sourceNode = nodes.find((n) => n.id === sourceId);
		if (!sourceNode) continue;

		if (sourceNode.type === "skill") {
			const data = sourceNode.data as SkillNodeData;
			entries.push({
				name: data.name || "Untitled Skill",
				content: data.content,
				libraries: data.libraries,
			});
		}

		if (sourceNode.type === "category") {
			const catData = sourceNode.data as CategoryNodeData;
			const catSkills = edges
				.filter((e) => e.target === sourceId)
				.map((e) => e.source);

			for (const skillId of catSkills) {
				const skillNode = nodes.find((n) => n.id === skillId);
				if (!skillNode || skillNode.type !== "skill") continue;
				const data = skillNode.data as SkillNodeData;
				entries.push({
					name: data.name || "Untitled Skill",
					content: data.content,
					libraries: data.libraries,
					category: catData.name || undefined,
				});
			}
		}
	}

	return entries;
}

export function generateSimpleMarkdown(
	outputNodeId: string,
	nodes: Node[],
	edges: Edge[],
): string {
	const skills = collectConnectedSkills(outputNodeId, nodes, edges);
	if (skills.length === 0) return "";

	const outputNode = nodes.find((n) => n.id === outputNodeId);
	const outputData = outputNode?.data as OutputNodeData | undefined;
	const title = outputData?.title || "SKILL";

	const lines: string[] = [];
	lines.push(`# ${title}`);
	lines.push("");

	const categorized = new Map<string, SkillEntry[]>();
	const uncategorized: SkillEntry[] = [];

	for (const skill of skills) {
		if (skill.category) {
			const arr = categorized.get(skill.category) || [];
			arr.push(skill);
			categorized.set(skill.category, arr);
		} else {
			uncategorized.push(skill);
		}
	}

	for (const [category, catSkills] of categorized) {
		lines.push(`## ${category}`);
		lines.push("");
		for (const skill of catSkills) {
			appendSkill(lines, skill);
		}
	}

	if (uncategorized.length > 0) {
		if (categorized.size > 0) {
			lines.push("## Other Guidelines");
			lines.push("");
		}
		for (const skill of uncategorized) {
			appendSkill(lines, skill);
		}
	}

	return lines.join("\n");
}

function appendSkill(lines: string[], skill: SkillEntry): void {
	lines.push(`### ${skill.name}`);
	lines.push("");
	if (skill.libraries.length > 0) {
		lines.push(`**Libraries:** ${skill.libraries.join(", ")}`);
		lines.push("");
	}
	lines.push(skill.content);
	lines.push("");
}

export async function generateAIMarkdown(
	outputNodeId: string,
	nodes: Node[],
	edges: Edge[],
	config: AIConfig,
): Promise<string> {
	const skills = collectConnectedSkills(outputNodeId, nodes, edges);
	if (skills.length === 0) return "";

	const outputNode = nodes.find((n) => n.id === outputNodeId);
	const outputData = outputNode?.data as OutputNodeData | undefined;
	const title = outputData?.title || "SKILL";
	const existingMarkdown = outputData?.markdown || "";

	const contents = skills.map((s) => {
		const libs =
			s.libraries.length > 0 ? `\nLibraries: ${s.libraries.join(", ")}` : "";
		const cat = s.category ? `\nCategory: ${s.category}` : "";
		return `## ${s.name}${cat}${libs}\n\n${s.content}`;
	});

	contents.unshift(`Title: ${title}`);

	if (existingMarkdown) {
		contents.unshift(
			`Current SKILL.md content to refine/improve:\n\n${existingMarkdown}`,
		);
	}

	return generateWithAI(contents, config);
}

export async function refineSkillContent(
	skillName: string,
	currentContent: string,
	libraries: string[],
	config: AIConfig,
): Promise<string> {
	const parts: string[] = [];
	parts.push(`Skill name: ${skillName}`);
	if (libraries.length > 0) {
		parts.push(`Libraries: ${libraries.join(", ")}`);
	}
	parts.push(`Current content:\n\n${currentContent}`);
	parts.push(
		"Please refine and expand this skill's guidelines. Keep it concise, direct, and instructional. Return ONLY the refined content text, no headers or markdown formatting for the skill name.",
	);

	return generateWithAI(
		[
			"You are a technical writer refining coding skill guidelines for an AI assistant SKILL.md file. Improve clarity, add specific examples where helpful, and ensure guidelines are actionable. Return ONLY the refined content.",
			parts.join("\n\n"),
		],
		config,
	);
}
