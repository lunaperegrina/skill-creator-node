import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import { memo, useState } from "react";
import type { OutputNodeData } from "../../../types";

type OutputNodeProps = NodeProps;

function OutputNode({ id, data, selected }: OutputNodeProps) {
	const d = data as unknown as OutputNodeData;
	const [title, setTitle] = useState(d.title || "SKILL.md");

	function emitGenerate(useAI: boolean) {
		const event = new CustomEvent("skill-generate", {
			detail: { nodeId: id, useAI },
		});
		window.dispatchEvent(event);
	}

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
			<div className="output-actions">
				<button
					type="button"
					className="output-btn output-btn-primary"
					onClick={() => emitGenerate(false)}
				>
					Generate Markdown
				</button>
				<button
					type="button"
					className="output-btn output-btn-secondary"
					onClick={() => emitGenerate(true)}
				>
					Refine with AI
				</button>
			</div>
		</div>
	);
}

export default memo(OutputNode);
