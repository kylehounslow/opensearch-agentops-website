// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';

// https://astro.build/config
export default defineConfig({
	site: 'https://anirudha.github.io',
	base: '/opensearch-agentops-website/docs',
	integrations: [
		mermaid(),
		starlight({
			title: 'OpenSearch AgentOps',
			logo: {
				src: './src/assets/opensearch-logo-darkmode.svg',
			},
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/opensearch-project/agentops' }],
			components: {
				Header: './src/components/CustomHeader.astro',
			},
			sidebar: [
				{
					label: '🚀 Get Started',
					items: [
						{ label: 'Introduction', slug: 'get-started' },
					],
				},
			],
		}),
	],
});
