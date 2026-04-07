import type { LibraryOption } from "../types";

export const libraryCategories = [
	{ label: "State Management", value: "state" },
	{ label: "Data Fetching", value: "data-fetching" },
	{ label: "Forms", value: "forms" },
	{ label: "Validation", value: "validation" },
	{ label: "Routing", value: "routing" },
	{ label: "UI Components", value: "ui" },
	{ label: "Styling", value: "styling" },
	{ label: "Database / ORM", value: "database" },
	{ label: "Testing", value: "testing" },
	{ label: "Utilities", value: "utils" },
	{ label: "Meta-framework", value: "framework" },
	{ label: "Authentication", value: "auth" },
	{ label: "Icons", value: "icons" },
];

export const libraries: LibraryOption[] = [
	{
		label: "TanStack Query",
		value: "tanstack-query",
		category: "data-fetching",
	},
	{ label: "SWR", value: "swr", category: "data-fetching" },
	{ label: "Axios", value: "axios", category: "data-fetching" },
	{ label: "Zustand", value: "zustand", category: "state" },
	{ label: "Jotai", value: "jotai", category: "state" },
	{ label: "Redux Toolkit", value: "redux-toolkit", category: "state" },
	{ label: "MobX", value: "mobx", category: "state" },
	{ label: "React Hook Form", value: "react-hook-form", category: "forms" },
	{ label: "Formik", value: "formik", category: "forms" },
	{ label: "Zod", value: "zod", category: "validation" },
	{ label: "Yup", value: "yup", category: "validation" },
	{ label: "TanStack Router", value: "tanstack-router", category: "routing" },
	{ label: "React Router", value: "react-router", category: "routing" },
	{ label: "Next.js", value: "nextjs", category: "framework" },
	{ label: "TanStack Start", value: "tanstack-start", category: "framework" },
	{ label: "Remix", value: "remix", category: "framework" },
	{ label: "Shadcn/UI", value: "shadcn-ui", category: "ui" },
	{ label: "Radix UI", value: "radix-ui", category: "ui" },
	{ label: "Headless UI", value: "headless-ui", category: "ui" },
	{ label: "Framer Motion", value: "framer-motion", category: "ui" },
	{ label: "Tailwind CSS", value: "tailwindcss", category: "styling" },
	{ label: "CSS Modules", value: "css-modules", category: "styling" },
	{
		label: "Styled Components",
		value: "styled-components",
		category: "styling",
	},
	{ label: "Prisma", value: "prisma", category: "database" },
	{ label: "Drizzle", value: "drizzle", category: "database" },
	{ label: "Vitest", value: "vitest", category: "testing" },
	{ label: "Jest", value: "jest", category: "testing" },
	{ label: "Testing Library", value: "testing-library", category: "testing" },
	{ label: "Playwright", value: "playwright", category: "testing" },
	{ label: "Cypress", value: "cypress", category: "testing" },
	{ label: "date-fns", value: "date-fns", category: "utils" },
	{ label: "lodash", value: "lodash", category: "utils" },
	{ label: "Better Auth", value: "better-auth", category: "auth" },
	{ label: "NextAuth", value: "nextauth", category: "auth" },
	{ label: "Clerk", value: "clerk", category: "auth" },
	{ label: "Lucide React", value: "lucide-react", category: "icons" },
];

export function getLibByValue(value: string): LibraryOption | undefined {
	return libraries.find((l) => l.value === value);
}

export function getLibsByCategory(category: string): LibraryOption[] {
	return libraries.filter((l) => l.category === category);
}
