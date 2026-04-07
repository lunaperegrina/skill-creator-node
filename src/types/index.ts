import type { Edge, Node } from "@xyflow/react";

export interface SkillNodeData extends Record<string, unknown> {
	name: string;
	content: string;
	libraries: string[];
}

export interface CategoryNodeData extends Record<string, unknown> {
	name: string;
	description: string;
}

export interface OutputNodeData extends Record<string, unknown> {
	title: string;
	markdown: string;
}

export type FlowNode =
	| Node<SkillNodeData>
	| Node<CategoryNodeData>
	| Node<OutputNodeData>;

export interface AIProvider {
	id: string;
	name: string;
	baseUrl: string;
	models: AIModel[];
	custom?: boolean;
}

export interface AIModel {
	id: string;
	name: string;
}

export interface AIConfig {
	provider: string;
	apiKey: string;
	model: string;
}

export interface GraphData {
	nodes: Node[];
	edges: Edge[];
	version: number;
}

export interface LibraryOption {
	label: string;
	value: string;
	category: string;
}
