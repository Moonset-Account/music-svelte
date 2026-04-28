<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { playerStore, isPlaying } from '../lib/store/playerStore';
	import { createGestureRecognizer } from '../lib/utils/gestureUtils';
	import AudioPlayer from '../lib/components/AudioPlayer.svelte';
	import PlaybackControls from '../lib/components/PlaybackControls.svelte';
	import ProgressBar from '../lib/components/ProgressBar.svelte';
	import LyricsDisplay from '../lib/components/LyricsDisplay.svelte';
	import WaveformVisualizer from '../lib/components/WaveformVisualizer.svelte';
	import PlaylistPanel from '../lib/components/PlaylistPanel.svelte';
	import MiniPlayer from '../lib/components/MiniPlayer.svelte';
	import ThemeToggle from '../lib/components/ThemeToggle.svelte';
	import type { PlayerState, LoopMode } from '../lib/types';

	let playerState: PlayerState;
	let playing: boolean;

	const unsubscribePlayer = playerStore.subscribe(value => {
		playerState = value;
	});

	const unsubscribePlaying = isPlaying.subscribe(value => {
		playing = value;
	});

	let showPlaylist = true;
	let showLyrics = true;
	let showWaveform = true;

	let mainContainer: HTMLElement;
	let gestureRecognizer: ReturnType<typeof createGestureRecognizer>;

	const defaultCover = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect fill="%231a1a2e" width="300" height="300"/><text x="150" y="170" font-family="sans-serif" font-size="80" fill="%23666" text-anchor="middle">🎵</text></svg>';

	function handleCoverError(e: Event) {
		const target = e.target as HTMLImageElement;
		target.src = defaultCover;
	}

	onMount(() => {
		if (mainContainer && window.innerWidth <= 768) {
			gestureRecognizer = createGestureRecognizer(mainContainer);

			gestureRecognizer.on('swipeLeft', () => {
				showPlaylist = !showPlaylist;
			});

			gestureRecognizer.on('swipeRight', () => {
				showLyrics = !showLyrics;
			});

			gestureRecognizer.on('doubleTap', () => {
				console.log('Double tap - like');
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

	function toggleMiniPlayer() {
		playerStore.toggleMiniPlayer();
	}

	function formatPlaybackRate(rate: number): string {
		return rate === 1 ? '1.0x' : `${rate}x`;
	}

	function getLoopModeLabel(mode: LoopMode): string {
		switch (mode) {
			case 'none': return '不循环';
			case 'all': return '列表循环';
			case 'one': return '单曲循环';
			case 'range': return '区间循环';
			default: return '不循环';
		}
	}
</script>

<main class="app-container" bind:this={mainContainer}>
	<AudioPlayer let:togglePlayPause let:playSong let:playerState let:audioElement>
		{#if playerState?.isMiniPlayer}
			<MiniPlayer />
		{:else}
			<div class="player-layout">
				<header class="player-header">
					<div class="header-left">
						<h1 class="app-title">🎵 音乐播放器</h1>
					</div>
					<div class="header-right">
						<div class="view-controls">
							<button
								class="view-btn"
								class:active={showLyrics}
								on:click={() => showLyrics = !showLyrics}
								title="显示歌词"
							>
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
									<polyline points="14 2 14 8 20 8" />
									<line x1="16" y1="13" x2="8" y2="13" />
									<line x1="16" y1="17" x2="8" y2="17" />
								</svg>
							</button>

							<button
								class="view-btn"
								class:active={showWaveform}
								on:click={() => showWaveform = !showWaveform}
								title="显示波形"
							>
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<path d="M2 20h.01" />
									<path d="M7 20v-4" />
									<path d="M12 20v-8" />
									<path d="M17 20V8" />
									<path d="M22 4v16" />
								</svg>
							</button>

							<button
								class="view-btn"
								class:active={showPlaylist}
								on:click={() => showPlaylist = !showPlaylist}
								title="显示播放列表"
							>
								<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<line x1="8" y1="6" x2="21" y2="6" />
									<line x1="8" y1="12" x2="21" y2="12" />
									<line x1="8" y1="18" x2="21" y2="18" />
									<line x1="3" y1="6" x2="3.01" y2="6" />
									<line x1="3" y1="12" x2="3.01" y2="12" />
									<line x1="3" y1="18" x2="3.01" y2="18" />
								</svg>
							</button>
						</div>

						<ThemeToggle />

						<button
							class="mini-toggle-btn"
							on:click={toggleMiniPlayer}
							title="切换到迷你播放器"
						>
							<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
								<rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
								<line x1="8" y1="4" x2="8" y2="8" />
								<line x1="12" y1="4" x2="12" y2="8" />
								<line x1="16" y1="4" x2="16" y2="8" />
							</svg>
						</button>
					</div>
				</header>

				<div class="player-main">
					<div class="player-content">
						{#if playerState?.currentSong}
							<div class="current-song-section">
								<div class="album-cover-container">
									<div class="album-cover" class:spinning={playing}>
										<img
											src={playerState.currentSong.cover}
											alt={playerState.currentSong.title}
											on:error={handleCoverError}
										/>
									</div>
									<div class="cover-glow" />
								</div>

								<div class="song-info">
									<h2 class="song-title">{playerState.currentSong.title}</h2>
									<p class="song-artist">{playerState.currentSong.artist}</p>
									<p class="song-album">{playerState.currentSong.album}</p>
								</div>

								{#if showWaveform}
									<div class="waveform-section">
										<WaveformVisualizer />
									</div>
								{/if}

								<div class="progress-section">
									<ProgressBar />
								</div>

								<div class="controls-section">
									<PlaybackControls />
								</div>

								<div class="extra-info">
									<span class="info-item">
										<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
											<circle cx="12" cy="12" r="10" />
											<polyline points="12 6 12 12 16 14" />
										</svg>
										{playerState ? getLoopModeLabel(playerState.loopMode) : '不循环'}
									</span>
									<span class="info-item">
										<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
											<circle cx="12" cy="12" r="10" />
											<line x1="8" y1="15" x2="12" y2="11" />
											<line x1="12" y1="11" x2="16" y2="8" />
										</svg>
										{playerState ? formatPlaybackRate(playerState.playbackRate) : '1.0x'}
									</span>
									{#if playerState?.isShuffled}
										<span class="info-item active">
											<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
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
						{:else}
							<div class="empty-player">
								<svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
									<path d="M9 18V5l12-2v13" />
									<circle cx="6" cy="18" r="3" />
									<circle cx="18" cy="16" r="3" />
								</svg>
								<h2>选择一首歌曲开始播放</h2>
								<p>从右侧播放列表中选择歌曲</p>
							</div>
						{/if}

						{#if showLyrics && playerState?.currentSong}
							<div class="lyrics-section" class:collapsed={!showLyrics}>
								<div class="lyrics-header">
									<h3>歌词</h3>
								</div>
								<div class="lyrics-content">
									<LyricsDisplay />
								</div>
							</div>
						{/if}
					</div>

					{#if showPlaylist}
						<div class="playlist-sidebar" class:collapsed={!showPlaylist}>
							<PlaylistPanel />
						</div>
					{/if}
				</div>
			</div>
		{/if}
	</AudioPlayer>
</main>

<style>
	.app-container {
		width: 100vw;
		height: 100vh;
		overflow: hidden;
		background: var(--bg-primary);
		color: var(--text-primary);
	}

	.player-layout {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
	}

	.player-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16px 24px;
		border-bottom: 1px solid var(--border-color);
		background: var(--bg-secondary);
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.app-title {
		font-size: 20px;
		font-weight: 700;
		margin: 0;
		background: var(--accent-gradient);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.header-right {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.view-controls {
		display: flex;
		align-items: center;
		gap: 8px;
		background: var(--bg-card);
		padding: 4px;
		border-radius: 12px;
	}

	.view-btn,
	.mini-toggle-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		background: transparent;
		border: none;
		color: var(--text-muted);
		cursor: pointer;
		border-radius: 8px;
		transition: all var(--transition-fast);
	}

	.view-btn:hover,
	.mini-toggle-btn:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
	}

	.view-btn.active {
		background: var(--accent-primary);
		color: white;
	}

	.player-main {
		flex: 1;
		display: flex;
		overflow: hidden;
	}

	.player-content {
		flex: 1;
		display: flex;
		overflow: hidden;
	}

	.current-song-section {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 24px;
		overflow-y: auto;
	}

	.album-cover-container {
		position: relative;
		margin-bottom: 24px;
	}

	.album-cover {
		width: 280px;
		height: 280px;
		border-radius: 50%;
		overflow: hidden;
		position: relative;
		z-index: 1;
		box-shadow: var(--shadow-lg);
	}

	.album-cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.album-cover.spinning {
		animation: spin 8s linear infinite;
	}

	@keyframes spin {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}

	.cover-glow {
		position: absolute;
		top: 20px;
		left: 20px;
		right: 20px;
		bottom: 20px;
		border-radius: 50%;
		background: var(--accent-gradient);
		filter: blur(40px);
		opacity: 0.5;
		z-index: 0;
	}

	.song-info {
		text-align: center;
		margin-bottom: 24px;
	}

	.song-title {
		font-size: 28px;
		font-weight: 700;
		margin: 0 0 8px 0;
		color: var(--text-primary);
	}

	.song-artist {
		font-size: 16px;
		margin: 0 0 4px 0;
		color: var(--text-secondary);
	}

	.song-album {
		font-size: 14px;
		margin: 0;
		color: var(--text-muted);
	}

	.waveform-section {
		width: 100%;
		max-width: 600px;
		height: 80px;
		margin-bottom: 24px;
	}

	.progress-section {
		width: 100%;
		max-width: 500px;
		margin-bottom: 24px;
	}

	.controls-section {
		width: 100%;
		max-width: 400px;
		margin-bottom: 24px;
	}

	.extra-info {
		display: flex;
		align-items: center;
		gap: 16px;
		flex-wrap: wrap;
		justify-content: center;
	}

	.info-item {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		color: var(--text-muted);
	}

	.info-item.active {
		color: var(--accent-primary);
	}

	.empty-player {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 16px;
		color: var(--text-muted);
		padding: 40px;
		text-align: center;
	}

	.empty-player svg {
		opacity: 0.5;
	}

	.empty-player h2 {
		font-size: 20px;
		color: var(--text-secondary);
		margin: 0;
	}

	.empty-player p {
		font-size: 14px;
		margin: 0;
	}

	.lyrics-section {
		width: 320px;
		display: flex;
		flex-direction: column;
		background: var(--bg-secondary);
		border-left: 1px solid var(--border-color);
		transition: width var(--transition-normal);
	}

	.lyrics-section.collapsed {
		width: 0;
		overflow: hidden;
	}

	.lyrics-header {
		padding: 16px 20px;
		border-bottom: 1px solid var(--border-color);
	}

	.lyrics-header h3 {
		font-size: 16px;
		font-weight: 600;
		margin: 0;
	}

	.lyrics-content {
		flex: 1;
		overflow: hidden;
	}

	.playlist-sidebar {
		width: 360px;
		border-left: 1px solid var(--border-color);
		transition: width var(--transition-normal);
	}

	.playlist-sidebar.collapsed {
		width: 0;
		overflow: hidden;
	}

	@media (max-width: 1024px) {
		.player-main {
			flex-direction: column;
		}

		.playlist-sidebar {
			width: 100%;
			height: 40%;
			border-left: none;
			border-top: 1px solid var(--border-color);
		}

		.lyrics-section {
			display: none;
		}

		.album-cover {
			width: 200px;
			height: 200px;
		}

		.song-title {
			font-size: 22px;
		}
	}

	@media (max-width: 768px) {
		.player-header {
			padding: 12px 16px;
		}

		.app-title {
			font-size: 16px;
		}

		.view-controls {
			display: none;
		}

		.current-song-section {
			padding: 16px;
		}

		.album-cover {
			width: 160px;
			height: 160px;
		}

		.song-title {
			font-size: 18px;
		}

		.song-artist {
			font-size: 14px;
		}

		.waveform-section {
			height: 60px;
		}

		.playlist-sidebar {
			height: 50%;
		}
	}

	@media (max-width: 480px) {
		.album-cover {
			width: 120px;
			height: 120px;
		}

		.cover-glow {
			display: none;
		}

		.extra-info {
			gap: 8px;
		}

		.info-item {
			font-size: 11px;
		}
	}
</style>
