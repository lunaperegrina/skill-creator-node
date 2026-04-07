import type { Edge, Node } from "@xyflow/react";
import type { GraphData } from "../types";

const GRAPH_KEY = "skill-creator-graph";
const VERSION = 1;

export function saveGraph(nodes: Node[], edges: Edge[]): void {
	const data: GraphData = { nodes, edges, version: VERSION };
	try {
		localStorage.setItem(GRAPH_KEY, JSON.stringify(data));
	} catch {
		// storage full or unavailable
	}
}

export function loadGraph(): GraphData | null {
	try {
		const raw = localStorage.getItem(GRAPH_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw) as GraphData;
		if (data.version !== VERSION) return null;
		return data;
	} catch {
		return null;
	}
}

export function exportGraph(nodes: Node[], edges: Edge[]): string {
	const data: GraphData = { nodes, edges, version: VERSION };
	return JSON.stringify(data, null, 2);
}

export function importGraph(json: string): GraphData | null {
	try {
		const data = JSON.parse(json) as GraphData;
		if (!data.nodes || !data.edges) return null;
		return data;
	} catch {
		return null;
	}
}

export function clearGraph(): void {
	localStorage.removeItem(GRAPH_KEY);
}
