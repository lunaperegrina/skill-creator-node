import { useEffect, useRef, useState } from "react";
import { libraries, libraryCategories } from "../../lib/libraries";
import type { LibraryOption } from "../../types";

interface LibSelectProps {
	selected: string[];
	onChange: (libs: string[]) => void;
}

export default function LibSelect({ selected, onChange }: LibSelectProps) {
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		function handleClick(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) {
				setOpen(false);
				setSearch("");
			}
		}
		document.addEventListener("mousedown", handleClick);
		return () => document.removeEventListener("mousedown", handleClick);
	}, []);

	function toggle(value: string) {
		onChange(
			selected.includes(value)
				? selected.filter((v) => v !== value)
				: [...selected, value],
		);
	}

	const filtered = search
		? libraries.filter(
				(l) =>
					l.label.toLowerCase().includes(search.toLowerCase()) ||
					l.value.toLowerCase().includes(search.toLowerCase()),
			)
		: libraries;

	const grouped = libraryCategories
		.map((cat) => ({
			...cat,
			items: filtered.filter((l) => l.category === cat.value),
		}))
		.filter((g) => g.items.length > 0);

	function getLibLabel(value: string): string {
		return libraries.find((l) => l.value === value)?.label ?? value;
	}

	return (
		<div className="lib-select" ref={ref}>
			<div className="lib-chips">
				{selected.map((v) => (
					<span key={v} className="lib-chip">
						{getLibLabel(v)}
						<button
							type="button"
							className="lib-chip-remove"
							onClick={() => toggle(v)}
						>
							×
						</button>
					</span>
				))}
				<button
					type="button"
					className="lib-add-btn"
					onClick={() => setOpen(!open)}
				>
					+ lib
				</button>
			</div>

			{open && (
				<div className="lib-dropdown">
					<input
						type="text"
						className="lib-search"
						placeholder="Search libraries..."
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						data-autofocus
					/>
					<div className="lib-list">
						{grouped.map((group) => (
							<div key={group.value}>
								<div className="lib-group-label">{group.label}</div>
								{group.items.map((lib: LibraryOption) => (
									<button
										key={lib.value}
										type="button"
										className={`lib-option ${selected.includes(lib.value) ? "is-selected" : ""}`}
										onClick={() => toggle(lib.value)}
									>
										<span className="lib-option-check">
											{selected.includes(lib.value) ? "✓" : ""}
										</span>
										{lib.label}
									</button>
								))}
							</div>
						))}
						{grouped.length === 0 && (
							<div className="lib-empty">No libraries found</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
}
