<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { playerStore } from '../store/playerStore';
	import { calculateLyricScrollPosition } from '../utils/lyricsUtils';
	import type { LyricLine, PlayerState } from '../types';

	let playerState: PlayerState;

	const unsubscribe = playerStore.subscribe(value => {
		playerState = value;
	});

	let lyricsContainer: HTMLDivElement;
	const lineHeight = 72;
	let containerHeight = 0;
	let scrollPosition = 0;

	$: lyrics = playerState?.currentSong?.lyrics || [];
	$: currentIndex = playerState?.currentLyricIndex ?? -1;

	$: if (lyricsContainer && currentIndex >= 0) {
		containerHeight = lyricsContainer.clientHeight;
		scrollPosition = calculateLyricScrollPosition(
			currentIndex,
			containerHeight,
			lineHeight
		);
		smoothScrollTo(scrollPosition);
	}

	function smoothScrollTo(targetPosition: number) {
		if (!lyricsContainer) return;

		const startPosition = lyricsContainer.scrollTop;
		const distance = targetPosition - startPosition;
		const duration = 300;
		const startTime = performance.now();

		function animate(currentTime: number) {
			const elapsed = currentTime - startTime;
			const progress = Math.min(elapsed / duration, 1);

			const easeProgress = progress < 0.5
				? 4 * progress * progress * progress
				: 1 - Math.pow(-2 * progress + 2, 3) / 2;

			lyricsContainer.scrollTop = startPosition + distance * easeProgress;

			if (progress < 1) {
				requestAnimationFrame(animate);
			}
		}

		requestAnimationFrame(animate);
	}

	function handleLyricClick(line: LyricLine) {
		playerStore.setCurrentTime(line.time);
	}

	function handleLyricKeyDown(e: KeyboardEvent, line: LyricLine) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			handleLyricClick(line);
		}
	}

	onDestroy(() => {
		unsubscribe();
	});
</script>

<div class="lyrics-display">
	{#if lyrics.length > 0}
		<div
			bind:this={lyricsContainer}
			class="lyrics-container"
			aria-label="歌词列表"
		>
			<div class="lyric-padding" style="height: {containerHeight / 2 - lineHeight / 2}px;" />

			{#each lyrics as line, index}
				<div
					role="button"
					tabindex="0"
					class="lyric-line"
					class:active={index === currentIndex}
					class:previous={index < currentIndex}
					class:next={index > currentIndex}
					on:click={() => handleLyricClick(line)}
					on:keydown={(e) => handleLyricKeyDown(e, line)}
					aria-label={`跳转到 ${line.text}`}
					style="height: {lineHeight}px;"
				>
					<span class="lyric-text">
						{line.text}
					</span>
					{#if line.translation}
						<span class="lyric-translation">
							{line.translation}
						</span>
					{/if}
				</div>
			{/each}

			<div class="lyric-padding" style="height: {containerHeight / 2 - lineHeight / 2}px;" />
		</div>
	{:else}
		<div class="no-lyrics">
			<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
				<path d="M9 18V5l12-2v13" />
				<circle cx="6" cy="18" r="3" />
				<circle cx="18" cy="16" r="3" />
			</svg>
			<p>暂无歌词</p>
		</div>
	{/if}
</div>

<style>
	.lyrics-display {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		position: relative;
		overflow: hidden;
	}

	.lyrics-container {
		flex: 1;
		overflow-y: auto;
		overflow-x: hidden;
		scroll-behavior: smooth;
		-ms-overflow-style: none;
		scrollbar-width: none;
	}

	.lyrics-container::-webkit-scrollbar {
		display: none;
	}

	.lyric-padding {
		flex-shrink: 0;
	}

	.lyric-line {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 8px 24px;
		text-align: center;
		cursor: pointer;
		transition: all var(--transition-normal);
		opacity: 0.4;
		transform: scale(0.95);
		min-height: 72px;
	}

	.lyric-line:hover {
		opacity: 0.7;
		background: var(--bg-card);
	}

	.lyric-line.previous,
	.lyric-line.next {
		opacity: 0.5;
		transform: scale(0.97);
	}

	.lyric-line.active {
		opacity: 1;
		transform: scale(1.05);
	}

	.lyric-text {
		font-size: 18px;
		font-weight: 500;
		color: var(--text-secondary);
		transition: all var(--transition-normal);
		line-height: 1.4;
	}

	.lyric-line.active .lyric-text {
		font-size: 22px;
		font-weight: 700;
		color: var(--accent-primary);
		text-shadow: 0 0 20px rgba(233, 69, 96, 0.3);
	}

	.lyric-translation {
		font-size: 13px;
		color: var(--text-muted);
		margin-top: 4px;
		transition: all var(--transition-normal);
		line-height: 1.3;
		opacity: 0.7;
	}

	.lyric-line.active .lyric-translation {
		font-size: 14px;
		color: var(--accent-secondary);
		opacity: 0.9;
	}

	.no-lyrics {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 16px;
		color: var(--text-muted);
	}

	.no-lyrics svg {
		opacity: 0.5;
	}

	.no-lyrics p {
		font-size: 14px;
	}

	@media (max-width: 768px) {
		.lyric-text {
			font-size: 16px;
		}

		.lyric-line.active .lyric-text {
			font-size: 20px;
		}

		.lyric-line {
			padding: 0 16px;
		}
	}
</style>
