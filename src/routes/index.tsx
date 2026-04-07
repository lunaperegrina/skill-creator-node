import { createFileRoute } from "@tanstack/react-router";
import FlowEditor from "../components/flow/FlowEditor";

export const Route = createFileRoute("/")({ component: App });

function App() {
	return <FlowEditor />;
}
