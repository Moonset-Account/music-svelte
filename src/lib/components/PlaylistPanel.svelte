<script lang="ts">
	import { playerStore } from '../store/playerStore';
	import type { Song, PlayerState } from '../types';
	import { onDestroy } from 'svelte';

	let playerState: PlayerState;

	const unsubscribe = playerStore.subscribe(value => {
		playerState = value;
	});

	$: playlist = playerState?.playlist ?? [];
	$: currentIndex = playerState?.currentIndex ?? -1;
	$: isShuffled = playerState?.isShuffled ?? false;

	function playSong(index: number) {
		playerStore.playIndex(index);
	}

	function handleKeyDown(e: KeyboardEvent, index: number) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			playSong(index);
		}
	}

	function removeSong(index: number, e: MouseEvent) {
		e.stopPropagation();
		playerStore.removeFromPlaylist(index);
	}

	function formatDuration(seconds: number): string {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	}

	const defaultCover = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23333" width="100" height="100"/><text x="50" y="60" font-family="sans-serif" font-size="40" fill="%23666" text-anchor="middle">🎵</text></svg>';

	function handleImageError(e: Event) {
		const target = e.target as HTMLImageElement;
		target.src = defaultCover;
	}

	onDestroy(() => {
		unsubscribe();
	});
</script>

<div class="playlist-panel">
	<div class="playlist-header">
		<h3 class="playlist-title">播放列表</h3>
		<div class="playlist-stats">
			<span>{playlist.length} 首歌曲</span>
			{#if isShuffled}
				<span class="shuffle-indicator">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polyline points="16 3 21 3 21 8" />
						<line x1="4" y1="20" x2="21" y2="3" />
						<polyline points="21 16 21 21 16 21" />
						<line x1="15" y1="15" x2="21" y2="21" />
						<line x1="4" y1="4" x2="9" y2="9" />
					</svg>
					随机播放
				</span>
			{/if}
		</div>
	</div>

	<div class="playlist-container">
		{#if playlist.length === 0}
			<div class="empty-playlist">
				<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
					<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
					<polyline points="14 2 14 8 20 8" />
					<circle cx="10" cy="15" r="2" />
					<path d="M10 17c0 0 4 0 4-2s-4-3-4-3" />
				</svg>
				<p>播放列表为空</p>
			</div>
		{:else}
			{#each playlist as song, index}
				<div
					role="button"
					tabindex="0"
					class="playlist-item"
					class:active={index === currentIndex}
					class:playing={index === currentIndex && playerState?.playbackState === 'playing'}
					on:click={() => playSong(index)}
					on:keydown={(e) => handleKeyDown(e, index)}
				>
					<div class="item-cover">
						{#if index === currentIndex && playerState?.playbackState === 'playing'}
							<div class="playing-indicator">
								<span class="bar" />
								<span class="bar" />
								<span class="bar" />
							</div>
						{:else}
							<img
								src={song.cover}
								alt={song.title}
								loading="lazy"
								on:error={handleImageError}
							/>
							<span class="item-number">{index + 1}</span>
						{/if}
					</div>

					<div class="item-info">
						<div class="item-title">{song.title}</div>
						<div class="item-artist">{song.artist} · {song.album}</div>
					</div>

					<div class="item-duration">
						{formatDuration(song.duration)}
					</div>

					<div class="item-actions">
						<button
							class="remove-btn"
							on:click={(e) => removeSong(index, e)}
							title="从播放列表移除"
						>
							<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<line x1="18" y1="6" x2="6" y2="18" />
								<line x1="6" y1="6" x2="18" y2="18" />
							</svg>
						</button>
					</div>
				</div>
			{/each}
		{/if}
	</div>
</div>

<style>
	.playlist-panel {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		background: var(--bg-secondary);
		border-radius: var(--border-radius);
		overflow: hidden;
	}

	.playlist-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 16px 20px;
		border-bottom: 1px solid var(--border-color);
	}

	.playlist-title {
		font-size: 16px;
		font-weight: 600;
		color: var(--text-primary);
		margin: 0;
	}

	.playlist-stats {
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 12px;
		color: var(--text-muted);
	}

	.shuffle-indicator {
		display: flex;
		align-items: center;
		gap: 4px;
		color: var(--accent-primary);
	}

	.playlist-container {
		flex: 1;
		overflow-y: auto;
		overflow-x: hidden;
	}

	.empty-playlist {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		height: 100%;
		gap: 16px;
		color: var(--text-muted);
		padding: 40px;
		text-align: center;
	}

	.empty-playlist svg {
		opacity: 0.5;
	}

	.empty-playlist p {
		font-size: 14px;
	}

	.playlist-item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		cursor: pointer;
		transition: all var(--transition-fast);
		border-bottom: 1px solid var(--border-color);
	}

	.playlist-item:last-child {
		border-bottom: none;
	}

	.playlist-item:hover {
		background: var(--bg-hover);
	}

	.playlist-item:active {
		background: var(--bg-active);
	}

	.playlist-item.active {
		background: rgba(233, 69, 96, 0.1);
	}

	.item-cover {
		position: relative;
		width: 48px;
		height: 48px;
		flex-shrink: 0;
		border-radius: var(--border-radius-sm);
		overflow: hidden;
	}

	.item-cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.item-number {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(0, 0, 0, 0.5);
		color: var(--text-primary);
		font-size: 12px;
		font-weight: 500;
		opacity: 0;
		transition: opacity var(--transition-fast);
	}

	.playlist-item:hover .item-number {
		opacity: 1;
	}

	.playing-indicator {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 2px;
		background: rgba(0, 0, 0, 0.6);
	}

	.playing-indicator .bar {
		width: 3px;
		height: 12px;
		background: var(--accent-primary);
		border-radius: 1px;
		animation: playingBars 0.8s ease-in-out infinite;
	}

	.playing-indicator .bar:nth-child(1) {
		animation-delay: 0s;
	}

	.playing-indicator .bar:nth-child(2) {
		animation-delay: 0.2s;
	}

	.playing-indicator .bar:nth-child(3) {
		animation-delay: 0.4s;
	}

	@keyframes playingBars {
		0%, 100% {
			height: 4px;
		}
		50% {
			height: 12px;
		}
	}

	.item-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.item-title {
		font-size: 14px;
		font-weight: 500;
		color: var(--text-primary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.playlist-item.active .item-title {
		color: var(--accent-primary);
	}

	.item-artist {
		font-size: 12px;
		color: var(--text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.item-duration {
		font-size: 12px;
		color: var(--text-muted);
		flex-shrink: 0;
		min-width: 40px;
		text-align: right;
	}

	.item-actions {
		display: none;
		flex-shrink: 0;
	}

	.playlist-item:hover .item-actions {
		display: block;
	}

	.remove-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		padding: 0;
		background: transparent;
		border: none;
		color: var(--text-muted);
		cursor: pointer;
		border-radius: 50%;
		transition: all var(--transition-fast);
	}

	.remove-btn:hover {
		background: var(--bg-hover);
		color: var(--accent-primary);
	}

	@media (max-width: 768px) {
		.playlist-header {
			padding: 12px 16px;
		}

		.playlist-stats {
			display: none;
		}

		.playlist-item {
			padding: 10px 12px;
		}

		.item-cover {
			width: 40px;
			height: 40px;
		}

		.item-duration {
			display: none;
		}

		.item-actions {
			display: block;
		}
	}
</style>
