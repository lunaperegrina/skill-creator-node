import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownPreviewProps {
	content: string;
}

export default function MarkdownPreview({ content }: MarkdownPreviewProps) {
	return <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>;
}
