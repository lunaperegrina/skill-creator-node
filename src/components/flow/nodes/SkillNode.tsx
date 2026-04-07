import type { NodeProps } from "@xyflow/react";
import { Handle, Position } from "@xyflow/react";
import { memo, useState } from "react";
import type { SkillNodeData } from "../../../types";
import LibSelect from "../LibSelect";

function SkillNode({ data, selected }: NodeProps) {
	const d = data as unknown as SkillNodeData;
	const [name, setName] = useState(d.name || "Skill");
	const [content, setContent] = useState(d.content || "");
	const [libraries, setLibraries] = useState<string[]>(d.libraries || []);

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
			</div>
			<textarea
				className="flow-node-textarea"
				value={content}
				onChange={(e) => {
					setContent(e.target.value);
					d.content = e.target.value;
				}}
				placeholder="Describe the guidelines for this skill..."
				rows={5}
			/>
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
