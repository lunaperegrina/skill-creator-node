import { Link } from "@tanstack/react-router";
import { Download, Upload } from "lucide-react";
import { useCallback, useRef } from "react";
import { exportGraph, importGraph } from "../../lib/graph-storage";
import ApiKeyBar from "../ApiKeyBar";
import ThemeToggle from "../ThemeToggle";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "../ui/sidebar";

interface SidebarProps {
	onAddNode: (type: string) => void;
	onImport: (data: ReturnType<typeof importGraph>) => void;
	nodesLength: number;
	edgesLength: number;
}

export default function AppSidebar({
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
		<Sidebar variant="inset" collapsible="none">
			<SidebarHeader className="px-4 py-3">
				<Link
					to="/"
					className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground hover:opacity-80 transition-opacity"
				>
					<span className="size-2 rounded-full bg-primary shrink-0" />
					Skill Creator
				</Link>
			</SidebarHeader>

			<SidebarContent className="px-3">
				<SidebarGroup>
					<SidebarGroupLabel>Nodes</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu className="w-full gap-4">
							<SidebarMenuItem>
								<SidebarMenuButton
									draggable
									onDragStart={(e: React.DragEvent) => onDragStart(e, "skill")}
									onClick={() => onAddNode("skill")}
									className="flex items-center cursor-grab"
								>
									<span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-sm shrink-0">
										✦
									</span>
									<div className="flex flex-col">
										<span className="text-sm font-semibold leading-tight">
											Skill
										</span>
										<span className="text-xs text-muted-foreground">
											Guidelines + libraries
										</span>
									</div>
								</SidebarMenuButton>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton
									draggable
									onDragStart={(e: React.DragEvent) =>
										onDragStart(e, "category")
									}
									onClick={() => onAddNode("category")}
									className="flex items-center gap-2.5 cursor-grab"
								>
									<span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-sm shrink-0">
										📁
									</span>
									<div className="flex flex-col">
										<span className="text-sm font-semibold leading-tight">
											Category
										</span>
										<span className="text-xs text-muted-foreground">
											Group related skills
										</span>
									</div>
								</SidebarMenuButton>
							</SidebarMenuItem>
							<SidebarMenuItem>
								<SidebarMenuButton
									draggable
									onDragStart={(e: React.DragEvent) => onDragStart(e, "output")}
									onClick={() => onAddNode("output")}
									className="flex items-center gap-2.5 cursor-grab"
								>
									<span className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-sm shrink-0">
										📄
									</span>
									<div className="flex flex-col">
										<span className="text-sm font-semibold leading-tight">
											Output
										</span>
										<span className="text-xs text-muted-foreground">
											Generate markdown
										</span>
									</div>
								</SidebarMenuButton>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				<Separator className="my-2" />

				<div className="text-center text-[11px] text-muted-foreground px-2 py-1">
					{nodesLength} nodes · {edgesLength} edges
				</div>

				<div className="flex flex-col gap-1.5 px-2 mt-1">
					<Button
						variant="outline"
						size="sm"
						className="w-full"
						onClick={handleExport}
						disabled={nodesLength === 0}
					>
						<Download className="size-3.5" />
						Export JSON
					</Button>
					<Button
						variant="outline"
						size="sm"
						className="w-full"
						onClick={handleImport}
					>
						<Upload className="size-3.5" />
						Import JSON
					</Button>
					<input
						ref={fileRef}
						type="file"
						accept=".json"
						onChange={handleFileChange}
						className="hidden"
					/>
				</div>
			</SidebarContent>

			<SidebarFooter className="gap-2 px-3 pb-3">
				<ThemeToggle />
				<ApiKeyBar />
			</SidebarFooter>
		</Sidebar>
	);
}
