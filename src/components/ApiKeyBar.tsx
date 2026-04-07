import { useCallback, useEffect, useState } from "react";
import { loadAIConfig, saveAIConfig } from "../lib/ai-client";
import { getProviderModels, providers } from "../lib/providers";
import type { AIConfig, AIModel, AIProvider } from "../types";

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
		<div className={`api-bar ${expanded ? "is-expanded" : ""}`}>
			<button
				type="button"
				className="api-bar-toggle"
				onClick={() => setExpanded(!expanded)}
			>
				<span className={`api-bar-status ${hasKey ? "is-connected" : ""}`} />
				<span className="api-bar-label">
					{hasKey ? `${selectedProvider?.name} · ${model}` : "Configure AI"}
				</span>
				<span className="api-bar-chevron">{expanded ? "▾" : "▴"}</span>
			</button>

			{expanded && (
				<div className="api-bar-body">
					<div className="api-bar-field">
						<label htmlFor="ai-provider" className="api-bar-label-field">
							Provider
						</label>
						<select
							id="ai-provider"
							className="api-bar-select"
							value={provider}
							onChange={(e) => handleProviderChange(e.target.value)}
						>
							{providers.map((p: AIProvider) => (
								<option key={p.id} value={p.id}>
									{p.name}
								</option>
							))}
						</select>
					</div>

					{selectedProvider?.custom && (
						<div className="api-bar-field">
							<label htmlFor="ai-url" className="api-bar-label-field">
								Base URL
							</label>
							<input
								id="ai-url"
								type="url"
								className="api-bar-input"
								placeholder="https://api.example.com/v1"
								value={customBaseUrl}
								onChange={(e) => handleCustomUrlChange(e.target.value)}
							/>
						</div>
					)}

					<div className="api-bar-field">
						<label htmlFor="ai-model" className="api-bar-label-field">
							Model
						</label>
						{models.length > 0 ? (
							<select
								id="ai-model"
								className="api-bar-select"
								value={model}
								onChange={(e) => handleModelChange(e.target.value)}
							>
								{models.map((m: AIModel) => (
									<option key={m.id} value={m.id}>
										{m.name}
									</option>
								))}
							</select>
						) : (
							<input
								id="ai-model"
								type="text"
								className="api-bar-input"
								placeholder="model-name"
								value={model}
								onChange={(e) => handleModelChange(e.target.value)}
							/>
						)}
					</div>

					<div className="api-bar-field">
						<label htmlFor="ai-key" className="api-bar-label-field">
							API Key
						</label>
						<div className="api-bar-key-wrap">
							<input
								id="ai-key"
								type={showKey ? "text" : "password"}
								className="api-bar-input"
								placeholder="sk-..."
								value={apiKey}
								onChange={(e) => handleApiKeyChange(e.target.value)}
							/>
							<button
								type="button"
								className="api-bar-eye"
								onClick={() => setShowKey(!showKey)}
								aria-label={showKey ? "Hide API key" : "Show API key"}
							>
								{showKey ? "◉" : "○"}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
