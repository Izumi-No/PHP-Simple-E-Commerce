"use client";

import { Link, useLocation, useNavigate } from "react-router-dom";
import type { AnchorHTMLAttributes, ReactNode } from "react";

export function scrollToHash(hash: string, behavior: ScrollBehavior = "smooth") {
	const id = hash.replace(/^#/, "");
	if (!id) return;
	// espera o próximo frame para garantir que a seção já renderizou
	requestAnimationFrame(() => {
		document
			.getElementById(id)
			?.scrollIntoView({ behavior, block: "start" });
	});
}

interface HashLinkProps
	extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
	to: string; // ex.: "#lojas"
	children: ReactNode;
}

/**
 * Link de âncora que rola até a seção mesmo dentro do SPA
 * (o React Router não rola para o hash sozinho).
 */
export function HashLink({ to, children, onClick, ...rest }: HashLinkProps) {
	const navigate = useNavigate();
	const location = useLocation();
	const hash = to.startsWith("#") ? to : `#${to}`;

	return (
		<Link
			to={{ pathname: location.pathname, hash }}
			onClick={(event) => {
				event.preventDefault();
				navigate({ pathname: location.pathname, hash }, { replace: false });
				scrollToHash(hash);
				onClick?.(event);
			}}
			{...rest}
		>
			{children}
		</Link>
	);
}
