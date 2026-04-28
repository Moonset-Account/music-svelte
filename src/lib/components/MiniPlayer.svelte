<script lang="ts">
	import { playerStore, isPlaying } from '../store/playerStore';
	import { createGestureRecognizer } from '../utils/gestureUtils';
	import { onMount, onDestroy } from 'svelte';
	import type { PlayerState } from '../types';

	let playerState: PlayerState;
	let playing: boolean;

	const unsubscribePlayer = playerStore.subscribe(value => {
		playerState = value;
	});

	const unsubscribePlaying = isPlaying.subscribe(value => {
		playing = value;
	});

	let gestureContainer: HTMLDivElement;
	let gestureRecognizer: ReturnType<typeof createGestureRecognizer>;

	onMount(() => {
		if (gestureContainer) {
			gestureRecognizer = createGestureRecognizer(gestureContainer);

			gestureRecognizer.on('swipeLeft', () => {
				playerStore.playNext();
			});

			gestureRecognizer.on('swipeRight', () => {
				playerStore.playPrevious();
			});

			gestureRecognizer.on('tap', () => {
				playerStore.togglePlayPause();
			});
		}
	});

	onDestroy(() => {
		unsubscribePlayer();
		unsubscribePlaying();
		if (gestureRecognizer) {
			gestureRecognizer.destroy();
		}
	});

	function formatTime(seconds: number): string {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	}

	function expandPlayer() {
		playerStore.setMiniPlayer(false);
	}

	function handleExpandKeyDown(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			expandPlayer();
		}
	}
</script>

{#if playerState?.currentSong}
	<div
		bind:this={gestureContainer}
		class="mini-player"
	>
		<div
			role="button"
			tabindex="0"
			class="mini-cover"
			on:click={expandPlayer}
			on:keydown={handleExpandKeyDown}
			aria-label="展开播放器"
		>
			<img
				src={playerState.currentSong.cover}
				alt={playerState.currentSong.title}
				class:spinning={playing}
			/>
			<div class="cover-overlay">
				<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
					<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
					<polyline points="15 3 21 3 21 9" />
					<line x1="10" y1="14" x2="21" y2="3" />
				</svg>
			</div>
		</div>

		<div
			role="button"
			tabindex="0"
			class="mini-info"
			on:click={expandPlayer}
			on:keydown={handleExpandKeyDown}
			aria-label="展开播放器"
		>
			<div class="mini-title">{playerState.currentSong.title}</div>
			<div class="mini-artist">{playerState.currentSong.artist}</div>
		</div>

		<div class="mini-progress">
			<div
				class="mini-progress-fill"
				style="width: {playerState.duration > 0 ? (playerState.currentTime / playerState.duration) * 100 : 0}%;"
			/>
		</div>

		<div class="mini-controls">
			<button
				class="mini-btn mini-prev"
				on:click={(e) => {
					e.stopPropagation();
					playerStore.playPrevious();
				}}
				title="上一首"
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
					<path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
				</svg>
			</button>

			<button
				class="mini-btn mini-play"
				on:click={(e) => {
					e.stopPropagation();
					playerStore.togglePlayPause();
				}}
				title={playing ? '暂停' : '播放'}
			>
				{#if playing}
					<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
						<path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
					</svg>
				{:else}
					<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
						<path d="M8 5v14l11-7z" />
					</svg>
				{/if}
			</button>

			<button
				class="mini-btn mini-next"
				on:click={(e) => {
					e.stopPropagation();
					playerStore.playNext();
				}}
				title="下一首"
			>
				<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
					<path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
				</svg>
			</button>
		</div>
	</div>
{/if}

<style>
	.mini-player {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		height: 72px;
		background: var(--bg-secondary);
		border-top: 1px solid var(--border-color);
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 0 16px;
		z-index: 1000;
		box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.2);
	}

	.mini-cover {
		position: relative;
		width: 52px;
		height: 52px;
		flex-shrink: 0;
		border-radius: 8px;
		overflow: hidden;
		cursor: pointer;
	}

	.mini-cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.mini-cover .spinning {
		animation: spin 4s linear infinite;
	}

	@keyframes spin {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}

	.cover-overlay {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0;
		transition: opacity var(--transition-fast);
	}

	.mini-cover:hover .cover-overlay {
		opacity: 1;
	}

	.mini-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
		cursor: pointer;
	}

	.mini-title {
		font-size: 14px;
		font-weight: 500;
		color: var(--text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mini-artist {
		font-size: 12px;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.mini-progress {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 2px;
		background: var(--progress-bg);
	}

	.mini-progress-fill {
		height: 100%;
		background: var(--accent-gradient);
		transition: width 0.1s linear;
	}

	.mini-controls {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.mini-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		background: transparent;
		border: none;
		color: var(--text-secondary);
		cursor: pointer;
		border-radius: 50%;
		transition: all var(--transition-fast);
	}

	.mini-btn:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
	}

	.mini-play {
		width: 40px;
		height: 40px;
		background: var(--accent-primary);
		color: white;
	}

	.mini-play:hover {
		background: var(--accent-secondary);
		color: white;
		transform: scale(1.05);
	}

	@media (max-width: 768px) {
		.mini-player {
			height: 64px;
			padding: 0 12px;
		}

		.mini-cover {
			width: 44px;
			height: 44px;
		}

		.mini-controls {
			gap: 4px;
		}

		.mini-btn {
			width: 32px;
			height: 32px;
		}

		.mini-play {
			width: 36px;
			height: 36px;
		}
	}
</style>
