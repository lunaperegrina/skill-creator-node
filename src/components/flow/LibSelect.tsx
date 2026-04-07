import { Check, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { libraries, libraryCategories } from "../../lib/libraries";
import type { LibraryOption } from "../../types";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";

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
		<div className="mt-2.5 relative" ref={ref}>
			<div className="flex flex-wrap gap-1 items-center">
				{selected.map((v) => (
					<Badge key={v} variant="secondary" className="gap-1 text-[11px]">
						{getLibLabel(v)}
						<button
							type="button"
							className="inline-flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity"
							onClick={() => toggle(v)}
						>
							<X className="size-3" />
						</button>
					</Badge>
				))}
				<Button
					variant="outline"
					size="xs"
					className="border-dashed text-muted-foreground hover:text-foreground"
					onClick={() => setOpen(!open)}
				>
					<Plus className="size-3" />
					lib
				</Button>
			</div>

			{open && (
				<div className="absolute bottom-full left-0 right-0 min-w-[240px] z-50 mb-1 rounded-lg border border-border bg-popover shadow-lg overflow-hidden">
					<div className="border-b border-border">
						<Input
							type="text"
							placeholder="Search libraries..."
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className="h-8 border-0 rounded-none focus-visible:ring-0 focus-visible:border-0 text-[13px]"
							autoFocus
						/>
					</div>
					<ScrollArea className="max-h-[200px]">
						<div className="py-1">
							{grouped.map((group) => (
								<div key={group.value}>
									<div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
										{group.label}
									</div>
									{group.items.map((lib: LibraryOption) => (
										<button
											key={lib.value}
											type="button"
											className={`flex items-center gap-2 w-full px-3 py-1.5 text-[13px] text-left transition-colors hover:bg-accent ${selected.includes(lib.value) ? "text-primary font-medium" : "text-foreground"}`}
											onClick={() => toggle(lib.value)}
										>
											<span className="w-4 text-center">
												{selected.includes(lib.value) && (
													<Check className="size-3" />
												)}
											</span>
											{lib.label}
										</button>
									))}
								</div>
							))}
							{grouped.length === 0 && (
								<div className="px-3 py-3 text-center text-muted-foreground text-[12px]">
									No libraries found
								</div>
							)}
						</div>
					</ScrollArea>
				</div>
			)}
		</div>
	);
}
