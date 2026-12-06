export type StackLayer = "interface" | "api" | "data" | "cloud";
export type StackTheme = "light" | "dark";

export const STACK_LAYERS: StackLayer[] = ["interface", "api", "data", "cloud"];

export const LAYER_COLORS: Record<StackTheme, Record<StackLayer, string>> = {
	dark: { interface: "#38BDF8", api: "#A78BFA", data: "#4ADE80", cloud: "#FBBF24" },
	light: { interface: "#075985", api: "#5B21B6", data: "#166534", cloud: "#92400E" },
};
