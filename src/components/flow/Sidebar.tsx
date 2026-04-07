import { useCallback, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { exportGraph, importGraph } from "../../lib/graph-storage";
import ApiKeyBar from "../ApiKeyBar";
import ThemeToggle from "../ThemeToggle";

interface SidebarProps {
	onAddNode: (type: string) => void;
	onImport: (data: ReturnType<typeof importGraph>) => void;
	nodesLength: number;
	edgesLength: number;
}

export default function Sidebar({
	onAddNode,
	onImport,
	nodesLength,
	edgesLength,
}: SidebarProps) {
	const fileRef = useRef<HTMLInputElement>(null);

	const onDragStart = useCallback(
		(event: React.DragEvent, nodeType: string) => {
			event.dataTransfer.setData("application/reactflow", nodeType);
			event.dataTransfer.effectAllowed = "move";
		},
		[],
	);

	function handleExport() {
		const nodes = JSON.parse(
			localStorage.getItem("skill-creator-graph") || '{"nodes":[]}',
		).nodes;
		const edges = JSON.parse(
			localStorage.getItem("skill-creator-graph") || '{"edges":[]}',
		).edges;
		const json = exportGraph(nodes, edges);
		const blob = new Blob([json], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "skill-graph.json";
		a.click();
		URL.revokeObjectURL(url);
	}

	function handleImport() {
		fileRef.current?.click();
	}

	function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file) return;
		const reader = new FileReader();
		reader.onload = () => {
			const data = importGraph(reader.result as string);
			if (data) onImport(data);
		};
		reader.readAsText(file);
		e.target.value = "";
	}

	return (
		<div className="sidebar">
			<div className="sidebar-header">
				<Link to="/" className="sidebar-logo">
					<span className="sidebar-logo-dot" />
					Skill Creator
				</Link>
			</div>

			<div className="sidebar-content">
				<div className="sidebar-title">Nodes</div>

				<button
					type="button"
					className="sidebar-item"
					draggable
					onDragStart={(e) => onDragStart(e, "skill")}
					onClick={() => onAddNode("skill")}
				>
					<span className="sidebar-item-icon">✦</span>
					<div>
						<div className="sidebar-item-name">Skill</div>
						<div className="sidebar-item-desc">Guidelines + libraries</div>
					</div>
				</button>

				<button
					type="button"
					className="sidebar-item"
					draggable
					onDragStart={(e) => onDragStart(e, "category")}
					onClick={() => onAddNode("category")}
				>
					<span className="sidebar-item-icon">📁</span>
					<div>
						<div className="sidebar-item-name">Category</div>
						<div className="sidebar-item-desc">Group related skills</div>
					</div>
				</button>

				<button
					type="button"
					className="sidebar-item"
					draggable
					onDragStart={(e) => onDragStart(e, "output")}
					onClick={() => onAddNode("output")}
				>
					<span className="sidebar-item-icon">📄</span>
					<div>
						<div className="sidebar-item-name">Output</div>
						<div className="sidebar-item-desc">Generate markdown</div>
					</div>
				</button>

				<div className="sidebar-divider" />

				<div className="sidebar-stats">
					{nodesLength} nodes · {edgesLength} edges
				</div>

				<button
					type="button"
					className="sidebar-btn"
					onClick={handleExport}
					disabled={nodesLength === 0}
				>
					Export JSON
				</button>
				<button type="button" className="sidebar-btn" onClick={handleImport}>
					Import JSON
				</button>
				<input
					ref={fileRef}
					type="file"
					accept=".json"
					onChange={handleFileChange}
					className="hidden"
				/>
			</div>

			<div className="sidebar-footer">
				<div className="sidebar-footer-row">
					<ThemeToggle />
				</div>
				<ApiKeyBar />
			</div>
		</div>
	);
}
