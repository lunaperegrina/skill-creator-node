import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import { Eye, Pencil, Sparkles } from "lucide-react";
import { lazy, memo, Suspense, useState } from "react";
import type { SkillNodeData } from "../../../types";
import { Button } from "../../ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../ui/tooltip";
import LibSelect from "../LibSelect";

const MarkdownPreview = lazy(() => import("./MarkdownPreview"));

function SkillNode({ id, data, selected }: NodeProps) {
	const d = data as unknown as SkillNodeData;
	const [name, setName] = useState(d.name || "Skill");
	const [content, setContent] = useState(d.content || "");
	const [libraries, setLibraries] = useState<string[]>(d.libraries || []);
	const [mode, setMode] = useState<"edit" | "preview">("edit");

	function emitRefine() {
		const event = new CustomEvent("skill-refine", {
			detail: { nodeId: id },
		});
		window.dispatchEvent(event);
	}

	return (
		<div className={`flow-node skill-node ${selected ? "is-selected" : ""}`}>
				<Handle type="target" position={Position.Left} className="flow-handle" />
				<div className="flow-node-header">
					<span className="flow-node-icon">✦</span>
					<input
						type="text"
						className="flow-node-title"
						value={name}
						onChange={(e) => {
							setName(e.target.value);
							d.name = e.target.value;
						}}
						placeholder="Skill name..."
					/>
					<div className="flex gap-1">
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									size="icon"
									variant="ghost"
									className="size-7"
									onClick={emitRefine}
								>
									<Sparkles className="size-3.5" />
								</Button>
							</TooltipTrigger>
							<TooltipContent>Refine with AI</TooltipContent>
						</Tooltip>
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									size="icon"
									variant={mode === "edit" ? "default" : "ghost"}
									className="size-7"
									onClick={() => setMode("edit")}
								>
									<Pencil className="size-3.5" />
								</Button>
							</TooltipTrigger>
							<TooltipContent>Edit</TooltipContent>
						</Tooltip>
						<Tooltip>
							<TooltipTrigger asChild>
								<Button
									size="icon"
									variant={mode === "preview" ? "default" : "ghost"}
									className="size-7"
									onClick={() => setMode("preview")}
								>
									<Eye className="size-3.5" />
								</Button>
							</TooltipTrigger>
							<TooltipContent>Preview</TooltipContent>
						</Tooltip>
					</div>
				</div>
			{mode === "edit" ? (
				<textarea
					className="flow-node-textarea"
					value={content}
					onChange={(e) => {
						setContent(e.target.value);
						d.content = e.target.value;
					}}
					placeholder="Describe the guidelines for this skill..."
					rows={20}
				/>
			) : (
				<div className="flow-node-preview">
					{content ? (
						<Suspense
							fallback={
								<span className="text-xs text-muted-foreground">
									Loading...
								</span>
							}
						>
							<MarkdownPreview content={content} />
						</Suspense>
					) : (
						<p className="flow-node-preview-empty">
							No content yet. Switch to Edit to write.
						</p>
					)}
				</div>
			)}
			<LibSelect
				selected={libraries}
				onChange={(libs) => {
					setLibraries(libs);
					d.libraries = libs;
				}}
			/>
			<Handle type="source" position={Position.Right} className="flow-handle" />
		</div>
	);
}

export default memo(SkillNode);
