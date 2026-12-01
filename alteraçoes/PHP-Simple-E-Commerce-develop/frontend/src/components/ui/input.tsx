import { cn } from "@/lib/utils";
import * as React from "react";

export interface InputProps
	extends React.InputHTMLAttributes<HTMLInputElement> {
	error?: string;
	label?: string;
	hint?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
	({ className, type, error, label, hint, id, ...props }, ref) => {
		const inputId = id || React.useId();
		const errorId = error ? `${inputId}-error` : undefined;
		const hintId = hint ? `${inputId}-hint` : undefined;

		return (
			<div className="w-full">
				{label && (
					<label
						htmlFor={inputId}
						className="block text-sm font-medium text-foreground mb-1.5"
					>
						{label}
					</label>
				)}
				<input
					type={type}
					id={inputId}
					className={cn(
						"input-field w-full h-10 px-3 text-sm rounded-[var(--radius)] border transition-colors duration-150",
						"bg-input border-border text-foreground placeholder:text-muted-foreground",
						"focus:outline-none focus:border-primary focus:ring-3 focus:ring-ring/50",
						"disabled:cursor-not-allowed disabled:opacity-50",
						error &&
							"border-destructive focus:border-destructive focus:ring-destructive/50",
						className,
					)}
					aria-invalid={error ? "true" : "false"}
					aria-describedby={error ? errorId : hint ? hintId : undefined}
					ref={ref}
					{...props}
				/>
				{error && (
					<p
						id={errorId}
						className="mt-1.5 text-sm text-destructive"
						role="alert"
					>
						{error}
					</p>
				)}
				{hint && !error && (
					<p id={hintId} className="mt-1.5 text-sm text-muted-foreground">
						{hint}
					</p>
				)}
			</div>
		);
	},
);
Input.displayName = "Input";

export { Input };
