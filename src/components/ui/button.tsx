import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "../../lib/utils";

const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fill focus-visible:ring-offset-2 ring-offset-paper disabled:pointer-events-none disabled:opacity-50",
	{
		variants: {
			variant: {
				default: "bg-ink text-paper hover:bg-accent-fill hover:text-[#121417] active:scale-[0.98]",
				destructive: "bg-fail text-paper hover:opacity-90 active:scale-[0.98]",
				secondary: "bg-ink/[0.06] text-ink hover:bg-ink/10 active:scale-[0.98]",
				outline: "border border-line-strong bg-transparent text-ink hover:border-ink active:scale-[0.98]",
				ghost: "text-ink hover:bg-ink/[0.06]",
				link: "text-accent underline-offset-4 hover:underline",
			},
			size: {
				default: "h-10 px-4 py-2",
				sm: "h-9 px-3",
				lg: "h-12 px-6",
				icon: "h-10 w-10 p-0",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
);

export interface ButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement>,
		VariantProps<typeof buttonVariants> {
	asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant, size, asChild = false, ...props }, ref) => {
		const Comp = asChild ? Slot : "button";
		return (
			<Comp
				className={cn(buttonVariants({ variant, size, className }))}
				ref={ref}
				{...props}
			/>
		);
	},
);
Button.displayName = "Button";

export { Button };
