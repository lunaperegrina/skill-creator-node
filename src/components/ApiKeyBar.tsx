import { ChevronDown, ChevronUp, Eye, EyeOff } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { loadAIConfig, saveAIConfig } from "../lib/ai-client";
import { getProviderModels, providers } from "../lib/providers";
import type { AIConfig, AIModel, AIProvider } from "../types";
import { Button } from "./ui/button";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "./ui/collapsible";
import { Input } from "./ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./ui/select";

export default function ApiKeyBar() {
	const [expanded, setExpanded] = useState(false);
	const [provider, setProvider] = useState("openai");
	const [apiKey, setApiKey] = useState("");
	const [model, setModel] = useState("");
	const [showKey, setShowKey] = useState(false);
	const [customBaseUrl, setCustomBaseUrl] = useState("");

	useEffect(() => {
		const saved = loadAIConfig();
		if (saved) {
			setProvider(saved.provider);
			setApiKey(saved.apiKey);
			setModel(saved.model);
		}
	}, []);

	useEffect(() => {
		const models = getProviderModels(provider);
		if (models.length > 0 && !models.find((m: AIModel) => m.id === model)) {
			setModel(models[0].id);
		}
	}, [provider, model]);

	const selectedProvider = providers.find((p: AIProvider) => p.id === provider);
	const models = selectedProvider?.models ?? [];

	const persist = useCallback(
		(p: string, k: string, m: string) => {
			const config: AIConfig & { customBaseUrl?: string } = {
				provider: p,
				apiKey: k,
				model: m,
			};
			if (selectedProvider?.custom && customBaseUrl) {
				config.customBaseUrl = customBaseUrl;
			}
			saveAIConfig(config);
		},
		[selectedProvider, customBaseUrl],
	);

	function handleProviderChange(p: string) {
		setProvider(p);
		const m = getProviderModels(p);
		const newModel = m.length > 0 ? m[0].id : "";
		setModel(newModel);
		persist(p, apiKey, newModel);
	}

	function handleApiKeyChange(k: string) {
		setApiKey(k);
		persist(provider, k, model);
	}

	function handleModelChange(m: string) {
		setModel(m);
		persist(provider, apiKey, m);
	}

	function handleCustomUrlChange(url: string) {
		setCustomBaseUrl(url);
		persist(provider, apiKey, model);
	}

	const hasKey = apiKey.length > 0;

	return (
		<Collapsible open={expanded} onOpenChange={setExpanded}>
			<div className="rounded-lg border border-border bg-muted/50 overflow-hidden">
				<CollapsibleTrigger
					render={
						<Button
							variant="ghost"
							size="sm"
							className="w-full justify-start gap-2 px-3 py-1.5 h-auto text-[11px] font-medium"
						/>
					}
				>
					<span
						className={`size-1.5 rounded-full shrink-0 transition-colors ${hasKey ? "bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.4)]" : "bg-muted-foreground"}`}
					/>
					<span className="flex-1 text-left">
						{hasKey ? `${selectedProvider?.name} · ${model}` : "Configure AI"}
					</span>
					{expanded ? (
						<ChevronUp className="size-3 text-muted-foreground" />
					) : (
						<ChevronDown className="size-3 text-muted-foreground" />
					)}
				</CollapsibleTrigger>
				<CollapsibleContent>
					<div className="flex flex-col gap-2 px-3 pb-3">
						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="ai-provider"
								className="text-[11px] font-semibold tracking-wide text-muted-foreground"
							>
								Provider
							</label>
							<Select
								value={provider}
								onValueChange={(v) => {
									if (v) handleProviderChange(v);
								}}
							>
								<SelectTrigger className="w-full h-7 text-[12px]">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{providers.map((p: AIProvider) => (
										<SelectItem key={p.id} value={p.id}>
											{p.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						{selectedProvider?.custom && (
							<div className="flex flex-col gap-1.5">
								<label
									htmlFor="ai-url"
									className="text-[11px] font-semibold tracking-wide text-muted-foreground"
								>
									Base URL
								</label>
								<Input
									id="ai-url"
									type="url"
									placeholder="https://api.example.com/v1"
									value={customBaseUrl}
									onChange={(e) => handleCustomUrlChange(e.target.value)}
									className="h-7 text-[12px]"
								/>
							</div>
						)}

						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="ai-model"
								className="text-[11px] font-semibold tracking-wide text-muted-foreground"
							>
								Model
							</label>
							{models.length > 0 ? (
								<Select
									value={model}
									onValueChange={(v) => {
										if (v) handleModelChange(v);
									}}
								>
									<SelectTrigger className="w-full h-7 text-[12px]">
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{models.map((m: AIModel) => (
											<SelectItem key={m.id} value={m.id}>
												{m.name}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							) : (
								<Input
									id="ai-model"
									type="text"
									placeholder="model-name"
									value={model}
									onChange={(e) => handleModelChange(e.target.value)}
									className="h-7 text-[12px]"
								/>
							)}
						</div>

						<div className="flex flex-col gap-1.5">
							<label
								htmlFor="ai-key"
								className="text-[11px] font-semibold tracking-wide text-muted-foreground"
							>
								API Key
							</label>
							<div className="relative flex items-center">
								<Input
									id="ai-key"
									type={showKey ? "text" : "password"}
									placeholder="sk-..."
									value={apiKey}
									onChange={(e) => handleApiKeyChange(e.target.value)}
									className="h-7 text-[12px] pr-8"
								/>
								<Button
									type="button"
									variant="ghost"
									size="icon-xs"
									className="absolute right-1 text-muted-foreground hover:text-foreground"
									onClick={() => setShowKey(!showKey)}
									aria-label={showKey ? "Hide API key" : "Show API key"}
								>
									{showKey ? (
										<EyeOff className="size-3.5" />
									) : (
										<Eye className="size-3.5" />
									)}
								</Button>
							</div>
						</div>
					</div>
				</CollapsibleContent>
			</div>
		</Collapsible>
	);
}
