import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import { memo, useState } from "react";
import type { CategoryNodeData } from "../../../types";

function CategoryNode({ data, selected }: NodeProps) {
	const d = data as unknown as CategoryNodeData;
	const [name, setName] = useState(d.name || "Category");
	const [description, setDescription] = useState(d.description || "");

	return (
		<div className={`flow-node category-node ${selected ? "is-selected" : ""}`}>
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
			<div className="flow-node-header">
				<span className="flow-node-icon">📁</span>
				<input
					type="text"
					className="flow-node-title"
					value={name}
					onChange={(e) => {
						setName(e.target.value);
						d.name = e.target.value;
					}}
					placeholder="Category name..."
				/>
			</div>
			<input
				type="text"
				className="flow-node-input"
				value={description}
				onChange={(e) => {
					setDescription(e.target.value);
					d.description = e.target.value;
				}}
				placeholder="Description (optional)..."
			/>
			<Handle type="source" position={Position.Right} className="flow-handle" />
		</div>
	);
}

export default memo(CategoryNode);
