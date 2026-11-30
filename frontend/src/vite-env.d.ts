/// <reference types="vite/client" />
/// <reference types="@radix-ui/react-dialog" />
/// <reference types="@radix-ui/react-tabs" />
/// <reference types="@radix-ui/react-toast" />
/// <reference types="@radix-ui/react-tooltip" />
/// <reference types="@radix-ui/react-select" />
/// <reference types="@radix-ui/react-scroll-area" />
/// <reference types="@radix-ui/react-separator" />
/// <reference types="@radix-ui/react-slot" />
/// <reference types="@radix-ui/react-label" />

declare module "*.css" {
	const content: string;
	export default content;
}

interface ImportMetaEnv {
	readonly VITE_API_URL: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
