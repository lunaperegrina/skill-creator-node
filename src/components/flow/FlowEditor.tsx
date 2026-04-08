import {
	addEdge,
	Background,
	type Connection,
	Controls,
	type Edge,
	MarkerType,
	MiniMap,
	type Node,
	type NodeTypes,
	ReactFlow,
	ReactFlowProvider,
	useEdgesState,
	useNodesState,
	useReactFlow,
} from "@xyflow/react";
import { useCallback, useEffect, useRef, useState } from "react";
import "@xyflow/react/dist/style.css";
import { X } from "lucide-react";
import { TooltipProvider } from "../ui/tooltip";
import { loadAIConfig } from "../../lib/ai-client";
import { loadGraph, saveGraph } from "../../lib/graph-storage";
import {
	generateAIMarkdown,
	generateSimpleMarkdown,
	refineSkillContent,
} from "../../lib/markdown-generator";
import type { AIConfig, GraphData, SkillNodeData } from "../../types";
import { Button } from "../ui/button";
import { SidebarInset, SidebarProvider } from "../ui/sidebar";
import CategoryNode from "./nodes/CategoryNode";
import OutputNode from "./nodes/OutputNode";
import SkillNode from "./nodes/SkillNode";
import AppSidebar from "./Sidebar";

const nodeTypes: NodeTypes = {
	skill: SkillNode,
	category: CategoryNode,
	output: OutputNode,
};

const defaultEdgeOptions = {
	type: "smoothstep" as const,
	animated: true,
	markerEnd: { type: MarkerType.ArrowClosed },
	style: { strokeWidth: 2 },
};

let nodeId = 0;
function getId() {
	return `node_${nodeId++}`;
}

interface FlowEditorInnerProps {
	apiConfig: AIConfig | null;
}

function FlowEditorInner({ apiConfig }: FlowEditorInnerProps) {
	const reactFlowWrapper = useRef<HTMLDivElement>(null);
	const { screenToFlowPosition } = useReactFlow();
	const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
	const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
	const [generating, setGenerating] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const saved = loadGraph();
		if (saved) {
			setNodes(saved.nodes as Node[]);
			setEdges(saved.edges as Edge[]);
			const maxId = saved.nodes.reduce((max, n) => {
				const num = Number.parseInt(n.id.replace("node_", ""), 10);
				return Number.isNaN(num) ? max : Math.max(max, num);
			}, 0);
			nodeId = maxId + 1;
		} else {
			setNodes([
				{
					id: getId(),
					type: "skill",
					position: { x: 80, y: 120 },
					data: { name: "My Skill", content: "", libraries: [] },
				},
				{
					id: getId(),
					type: "output",
					position: { x: 600, y: 160 },
					data: { title: "SKILL.md", markdown: "" },
				},
			] as Node[]);
		}
	}, [setNodes, setEdges]);

	useEffect(() => {
		if (nodes.length === 0) return;
		const timer = setTimeout(() => {
			saveGraph(nodes, edges);
		}, 1000);
		return () => clearTimeout(timer);
	}, [nodes, edges]);

	const onConnect = useCallback(
		(params: Connection) => {
			setEdges((eds) =>
				addEdge(
					{
						...params,
						...defaultEdgeOptions,
					},
					eds,
				),
			);
		},
		[setEdges],
	);

	const addNode = useCallback(
		(type: string) => {
			const id = getId();
			const position = {
				x: 250 + Math.random() * 200,
				y: 150 + Math.random() * 200,
			};

			const nodeData: Record<string, unknown> = {};
			if (type === "skill") {
				nodeData.name = "New Skill";
				nodeData.content = "";
				nodeData.libraries = [];
			} else if (type === "category") {
				nodeData.name = "Category";
				nodeData.description = "";
			} else if (type === "output") {
				nodeData.title = "SKILL.md";
				nodeData.markdown = "";
			}

			const newNode = {
				id,
				type,
				position,
				data: nodeData,
			} as Node;
			setNodes((nds) => [...nds, newNode]);
		},
		[setNodes],
	);

	const onDragOver = useCallback((event: React.DragEvent) => {
		event.preventDefault();
		event.dataTransfer.dropEffect = "move";
	}, []);

	const onDrop = useCallback(
		(event: React.DragEvent) => {
			event.preventDefault();
			const type = event.dataTransfer.getData("application/reactflow");
			if (!type) return;

			const position = screenToFlowPosition({
				x: event.clientX,
				y: event.clientY,
			});

			const id = getId();
			const nodeData: Record<string, unknown> = {};
			if (type === "skill") {
				nodeData.name = "New Skill";
				nodeData.content = "";
				nodeData.libraries = [];
			} else if (type === "category") {
				nodeData.name = "Category";
				nodeData.description = "";
			} else if (type === "output") {
				nodeData.title = "SKILL.md";
				nodeData.markdown = "";
			}

			const newNode = { id, type, position, data: nodeData } as Node;
			setNodes((nds) => [...nds, newNode]);
		},
		[screenToFlowPosition, setNodes],
	);

	const handleImport = useCallback(
		(data: GraphData | null) => {
			if (!data) return;
			setNodes(data.nodes as Node[]);
			setEdges(data.edges as Edge[]);
		},
		[setNodes, setEdges],
	);

	const handleGenerate = useCallback(
		async (outputNodeId: string, useAI: boolean) => {
			setError(null);
			setGenerating(true);
			try {
				if (useAI) {
					if (!apiConfig?.apiKey) {
						setError("Configure your API key in the bottom bar first");
						setGenerating(false);
						return;
					}
					const md = await generateAIMarkdown(
						outputNodeId,
						nodes,
						edges,
						apiConfig,
					);
					if (!md) {
						setError("Connect skill nodes to this output node first");
						setGenerating(false);
						return;
					}
					setNodes((nds) =>
						nds.map((n) =>
							n.id === outputNodeId
								? { ...n, data: { ...n.data, markdown: md } }
								: n,
						),
					);
				} else {
					const md = generateSimpleMarkdown(outputNodeId, nodes, edges);
					if (!md) {
						setError("Connect skill nodes to this output node first");
						setGenerating(false);
						return;
					}
					setNodes((nds) =>
						nds.map((n) =>
							n.id === outputNodeId
								? { ...n, data: { ...n.data, markdown: md } }
								: n,
						),
					);
				}
			} catch (err) {
				setError(err instanceof Error ? err.message : "Unknown error");
			}
			setGenerating(false);
		},
		[nodes, edges, apiConfig, setNodes],
	);

	const handleSkillRefine = useCallback(
		async (skillNodeId: string) => {
			setError(null);
			setGenerating(true);
			try {
				if (!apiConfig?.apiKey) {
					setError("Configure your API key in the bottom bar first");
					setGenerating(false);
					return;
				}

				const skillNode = nodes.find((n) => n.id === skillNodeId);
				if (!skillNode || skillNode.type !== "skill") {
					setGenerating(false);
					return;
				}

				const skillData = skillNode.data as SkillNodeData;
				if (!skillData.content?.trim()) {
					setError("Add some content to the skill before refining");
					setGenerating(false);
					return;
				}

				const refined = await refineSkillContent(
					skillData.name || "Untitled Skill",
					skillData.content,
					skillData.libraries || [],
					apiConfig,
				);

				setNodes((nds) =>
					nds.map((n) =>
						n.id === skillNodeId
							? { ...n, data: { ...n.data, content: refined } }
							: n,
					),
				);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Unknown error");
			}
			setGenerating(false);
		},
		[nodes, apiConfig, setNodes],
	);

	useEffect(() => {
		function onSkillGenerate(e: Event) {
			const { nodeId: outputNodeId, useAI } = (e as CustomEvent).detail;
			void handleGenerate(outputNodeId, useAI);
		}
		function onSkillRefine(e: Event) {
			const { nodeId: skillNodeId } = (e as CustomEvent).detail;
			void handleSkillRefine(skillNodeId);
		}
		window.addEventListener("skill-generate", onSkillGenerate);
		window.addEventListener("skill-refine", onSkillRefine);
		return () => {
			window.removeEventListener("skill-generate", onSkillGenerate);
			window.removeEventListener("skill-refine", onSkillRefine);
		};
	}, [handleGenerate, handleSkillRefine]);

	return (
		<SidebarProvider>
			<AppSidebar
				onAddNode={addNode}
				onImport={handleImport}
				nodesLength={nodes.length}
				edgesLength={edges.length}
			/>
			<SidebarInset className="relative overflow-hidden">
				<TooltipProvider delay={0}>
					<div className="flow-canvas h-full w-full" ref={reactFlowWrapper}>
						<ReactFlow
						nodes={nodes}
						edges={edges}
						onNodesChange={onNodesChange}
						onEdgesChange={onEdgesChange}
						onConnect={onConnect}
						onDrop={onDrop}
						onDragOver={onDragOver}
						nodeTypes={nodeTypes}
						defaultEdgeOptions={defaultEdgeOptions}
						fitView
						deleteKeyCode={["Backspace", "Delete"]}
						className="flow-canvas-inner"
					>
						<Background gap={20} size={1.5} color="var(--flow-dot)" />
						<Controls className="flow-controls" />
						<MiniMap
							className="flow-minimap"
							maskColor="var(--flow-minimap-mask)"
						/>
						</ReactFlow>
					</div>

					{error && (
					<div className="flow-error">
						<span>{error}</span>
						<Button
							variant="ghost"
							size="icon-xs"
							onClick={() => setError(null)}
							className="text-destructive opacity-60 hover:opacity-100"
						>
							<X className="size-3.5" />
						</Button>
					</div>
				)}

				{generating && (
					<div className="flow-generating">
						<div className="flow-spinner" />
						<span>Generating...</span>
					</div>
				)}
				</TooltipProvider>
			</SidebarInset>
		</SidebarProvider>
	);
}

export default function FlowEditor() {
	const [apiConfig, setApiConfig] = useState<AIConfig | null>(null);

	useEffect(() => {
		setApiConfig(loadAIConfig());
	}, []);

	return (
		<ReactFlowProvider>
			<FlowEditorInner apiConfig={apiConfig} />
		</ReactFlowProvider>
	);
}
