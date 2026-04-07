import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import { Copy, Download, Eye, FileText, Pencil, Sparkles } from "lucide-react";
import {
	lazy,
	memo,
	Suspense,
	useCallback,
	useEffect,
	useRef,
	useState,
} from "react";
import type { OutputNodeData } from "../../../types";
import { Button } from "../../ui/button";

const MarkdownPreview = lazy(() => import("./MarkdownPreview"));

type OutputNodeProps = NodeProps;

function OutputNode({ id, data, selected }: OutputNodeProps) {
	const d = data as unknown as OutputNodeData;
	const [title, setTitle] = useState(d.title || "SKILL.md");
	const [markdown, setMarkdown] = useState(d.markdown || "");
	const [copied, setCopied] = useState(false);
	const [mode, setMode] = useState<"edit" | "preview">("preview");
	const prevMarkdownRef = useRef(d.markdown);

	useEffect(() => {
		if (d.markdown !== prevMarkdownRef.current) {
			prevMarkdownRef.current = d.markdown;
			setMarkdown(d.markdown || "");
		}
	}, [d.markdown]);

	function emitGenerate(useAI: boolean) {
		const event = new CustomEvent("skill-generate", {
			detail: { nodeId: id, useAI },
		});
		window.dispatchEvent(event);
	}

	const handleCopy = useCallback(() => {
		navigator.clipboard.writeText(markdown);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	}, [markdown]);

	const handleDownload = useCallback(() => {
		const blob = new Blob([markdown], { type: "text/markdown" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = title.endsWith(".md") ? title : `${title}.md`;
		a.click();
		URL.revokeObjectURL(url);
	}, [markdown, title]);

	return (
		<div className={`flow-node output-node ${selected ? "is-selected" : ""}`}>
			<Handle
				type="target"
				position={Position.Left}
				className="flow-handle"
				id="a"
			/>
			<Handle
				type="target"
				position={Position.Left}
				className="flow-handle flow-handle-2"
				id="b"
			/>
			<Handle
				type="target"
				position={Position.Left}
				className="flow-handle flow-handle-3"
				id="c"
			/>
			<Handle
				type="target"
				position={Position.Left}
				className="flow-handle flow-handle-4"
				id="d"
			/>
			<div className="flow-node-header">
				<span className="flow-node-icon">📄</span>
				<input
					type="text"
					className="flow-node-title"
					value={title}
					onChange={(e) => {
						setTitle(e.target.value);
						d.title = e.target.value;
					}}
				/>
			</div>
			<div className="flex gap-1.5 mt-2">
				<Button
					size="sm"
					className="flex-1 text-xs"
					onClick={() => emitGenerate(false)}
				>
					<FileText className="size-3.5" />
					Generate
				</Button>
				<Button
					variant="outline"
					size="sm"
					className="flex-1 text-xs"
					onClick={() => emitGenerate(true)}
				>
					<Sparkles className="size-3.5" />
					Refine with AI
				</Button>
			</div>
			{markdown && (
				<div className="flex gap-1.5 mt-2">
					<Button
						variant="outline"
						size="sm"
						className="flex-1 text-xs"
						onClick={handleCopy}
					>
						<Copy className="size-3.5" />
						{copied ? "Copied!" : "Copy"}
					</Button>
					<Button
						variant="outline"
						size="sm"
						className="flex-1 text-xs"
						onClick={handleDownload}
					>
						<Download className="size-3.5" />
						Download .md
					</Button>
				</div>
			)}
			<div className="flow-node-mode-toggle mt-2">
				<Button
					variant={mode === "edit" ? "default" : "ghost"}
					size="sm"
					className="flex-1 text-xs"
					onClick={() => setMode("edit")}
				>
					<Pencil className="size-3" />
					Edit
				</Button>
				<Button
					variant={mode === "preview" ? "default" : "ghost"}
					size="sm"
					className="flex-1 text-xs"
					onClick={() => setMode("preview")}
				>
					<Eye className="size-3" />
					Preview
				</Button>
			</div>
			{mode === "edit" ? (
				<textarea
					className="flow-node-markdown-textarea"
					value={markdown}
					onChange={(e) => {
						setMarkdown(e.target.value);
						d.markdown = e.target.value;
					}}
					placeholder="Click 'Generate' to create content, or type your own markdown here..."
					rows={30}
				/>
			) : (
				<div className="flow-node-preview flow-node-preview-lg">
					{markdown ? (
						<Suspense
							fallback={
								<span className="text-xs text-muted-foreground">
									Loading...
								</span>
							}
						>
							<MarkdownPreview content={markdown} />
						</Suspense>
					) : (
						<p className="flow-node-preview-empty">
							No content yet. Generate or switch to Edit to write.
						</p>
					)}
				</div>
			)}
		</div>
	);
}

export default memo(OutputNode);
