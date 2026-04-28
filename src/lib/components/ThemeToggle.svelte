<script lang="ts">
	import { playerStore, isDarkTheme } from '../store/playerStore';
	import { onMount, onDestroy } from 'svelte';

	let darkTheme: boolean;

	const unsubscribe = isDarkTheme.subscribe(value => {
		darkTheme = value;
	});

	onMount(() => {
		const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' | null;
		if (savedTheme) {
			playerStore.setThemeMode(savedTheme);
		} else {
			const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
			playerStore.setThemeMode(prefersDark ? 'dark' : 'light');
		}
	});

	onDestroy(() => {
		unsubscribe();
	});

	function toggleTheme() {
		playerStore.toggleTheme();
		localStorage.setItem('theme', darkTheme ? 'light' : 'dark');
	}
</script>

<button
	class="theme-toggle"
	on:click={toggleTheme}
	title={darkTheme ? '切换到浅色模式' : '切换到深色模式'}
	aria-label={darkTheme ? '切换到浅色模式' : '切换到深色模式'}
>
	<div class="toggle-container">
		<svg
			class="sun-icon"
			class:hidden={!darkTheme}
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
		>
			<circle cx="12" cy="12" r="5" />
			<line x1="12" y1="1" x2="12" y2="3" />
			<line x1="12" y1="21" x2="12" y2="23" />
			<line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
			<line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
			<line x1="1" y1="12" x2="3" y2="12" />
			<line x1="21" y1="12" x2="23" y2="12" />
			<line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
			<line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
		</svg>

		<svg
			class="moon-icon"
			class:hidden={darkTheme}
			width="20"
			height="20"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2"
		>
			<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
		</svg>

		<div class="toggle-slider">
			<div class="slider-circle" />
		</div>
	</div>
</button>

<style>
	.theme-toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		background: transparent;
		border: none;
		cursor: pointer;
		color: var(--text-secondary);
		transition: color var(--transition-fast);
	}

	.theme-toggle:hover {
		color: var(--text-primary);
	}

	.toggle-container {
		position: relative;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 4px 8px;
		border-radius: 20px;
		background: var(--bg-card);
		transition: background var(--transition-normal);
	}

	.theme-toggle:hover .toggle-container {
		background: var(--bg-hover);
	}

	.sun-icon,
	.moon-icon {
		transition: all var(--transition-normal);
	}

	.sun-icon {
		color: #fbbf24;
	}

	.moon-icon {
		color: #6366f1;
	}

	.hidden {
		opacity: 0;
		transform: scale(0.8);
		position: absolute;
	}

	.toggle-slider {
		position: relative;
		width: 40px;
		height: 20px;
		background: var(--progress-bg);
		border-radius: 10px;
		transition: background var(--transition-normal);
	}

	.slider-circle {
		position: absolute;
		top: 2px;
		left: 2px;
		width: 16px;
		height: 16px;
		background: var(--text-primary);
		border-radius: 50%;
		transition: transform var(--transition-normal);
		box-shadow: var(--shadow-sm);
	}

	:global([data-theme='dark']) .slider-circle {
		transform: translateX(20px);
	}

	:global([data-theme='light']) .slider-circle {
		transform: translateX(0);
	}

	@media (max-width: 768px) {
		.toggle-container {
			gap: 4px;
			padding: 4px 6px;
		}

		.toggle-slider {
			width: 32px;
			height: 16px;
		}

		.slider-circle {
			width: 12px;
			height: 12px;
		}

		:global([data-theme='dark']) .slider-circle {
			transform: translateX(16px);
		}
	}
</style>
