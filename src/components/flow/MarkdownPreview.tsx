import { useCallback, useState } from "react";

interface MarkdownPreviewProps {
	markdown: string;
	onClose: () => void;
}

export default function MarkdownPreview({
	markdown,
	onClose,
}: MarkdownPreviewProps) {
	const [copied, setCopied] = useState(false);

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
		a.download = "SKILL.md";
		a.click();
		URL.revokeObjectURL(url);
	}, [markdown]);

	return (
		<button type="button" className="preview-overlay" onClick={onClose}>
			<dialog
				className="preview-panel"
				onClick={(e) => e.stopPropagation()}
				onKeyDown={(e) => e.stopPropagation()}
				open
			>
				<div className="preview-header">
					<h2 className="preview-title">SKILL.md Preview</h2>
					<div className="preview-actions">
						<button type="button" className="preview-btn" onClick={handleCopy}>
							{copied ? "Copied!" : "Copy"}
						</button>
						<button
							type="button"
							className="preview-btn"
							onClick={handleDownload}
						>
							Download .md
						</button>
						<button
							type="button"
							className="preview-btn preview-btn-close"
							onClick={onClose}
						>
							✕
						</button>
					</div>
				</div>
				<div className="preview-body">
					<pre className="preview-code">{markdown}</pre>
				</div>
			</dialog>
		</button>
	);
}
