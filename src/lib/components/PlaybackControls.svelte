<script lang="ts">
	import { playerStore, isPlaying } from '../store/playerStore';
	import type { LoopMode, PlayerState } from '../types';
	import { onDestroy } from 'svelte';

	let playerState: PlayerState;
	let playing: boolean;

	const unsubscribePlayer = playerStore.subscribe(value => {
		playerState = value;
	});

	const unsubscribePlaying = isPlaying.subscribe(value => {
		playing = value;
	});

	const playbackSpeedOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
	let showSpeedMenu = false;

	function getLoopIcon(mode: LoopMode): string {
		switch (mode) {
			case 'none':
				return '🔁';
			case 'all':
				return '🔂';
			case 'one':
				return '🔁';
			case 'range':
				return '⏯';
			default:
				return '🔁';
		}
	}

	function getLoopLabel(mode: LoopMode): string {
		switch (mode) {
			case 'none':
				return '不循环';
			case 'all':
				return '列表循环';
			case 'one':
				return '单曲循环';
			case 'range':
				return '区间循环';
			default:
				return '不循环';
		}
	}

	function toggleSpeedMenu() {
		showSpeedMenu = !showSpeedMenu;
	}

	function setPlaybackRate(rate: number) {
		playerStore.setPlaybackRate(rate);
		showSpeedMenu = false;
	}

	let showVolumeSlider = false;

	function toggleVolumeSlider() {
		showVolumeSlider = !showVolumeSlider;
	}

	function handleVolumeChange(e: Event) {
		const input = e.target as HTMLInputElement;
		playerStore.setVolume(parseFloat(input.value));
	}

	function handlePlaybackRateChange(e: Event) {
		const input = e.target as HTMLInputElement;
		playerStore.setPlaybackRate(parseFloat(input.value));
	}

	function handleClickOutside() {
		showSpeedMenu = false;
		showVolumeSlider = false;
	}

	function formatPlaybackRate(rate: number): string {
		return rate === 1 ? '1.0x' : `${rate}x`;
	}

	onDestroy(() => {
		unsubscribePlayer();
		unsubscribePlaying();
	});
</script>

<div class="playback-controls" role="none" on:click={handleClickOutside}>
	<div class="main-controls">
		<button
			class="control-btn shuffle-btn"
			class:active={playerState?.isShuffled}
			on:click|stopPropagation={() => playerStore.toggleShuffle()}
			title={playerState?.isShuffled ? '取消随机播放' : '随机播放'}
		>
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<polyline points="16 3 21 3 21 8" />
				<line x1="4" y1="20" x2="21" y2="3" />
				<polyline points="21 16 21 21 16 21" />
				<line x1="15" y1="15" x2="21" y2="21" />
				<line x1="4" y1="4" x2="9" y2="9" />
			</svg>
		</button>

		<button
			class="control-btn prev-btn"
			on:click={() => playerStore.playPrevious()}
			title="上一首"
		>
			<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
				<path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
			</svg>
		</button>

		<button
			class="control-btn play-btn"
			on:click={() => playerStore.togglePlayPause()}
			title={playing ? '暂停' : '播放'}
		>
			{#if playing}
				<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
					<path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
				</svg>
			{:else}
				<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
					<path d="M8 5v14l11-7z" />
				</svg>
			{/if}
		</button>

		<button
			class="control-btn next-btn"
			on:click={() => playerStore.playNext()}
			title="下一首"
		>
			<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
				<path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
			</svg>
		</button>

		<button
			class="control-btn loop-btn"
			class:active={playerState?.loopMode !== 'none'}
			on:click|stopPropagation={() => playerStore.toggleLoopMode()}
			title={playerState ? getLoopLabel(playerState.loopMode) : '不循环'}
		>
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				{#if playerState?.loopMode === 'one'}
					<path d="M12 6v6l4 2" />
					<path d="M17 17H7a4 4 0 0 1-4-4 4 4 0 0 1 4-4h10a4 4 0 0 1 4 4 4 4 0 0 1-4 4" />
					<text x="12" y="15" text-anchor="middle" font-size="10" fill="currentColor">1</text>
				{:else if playerState?.loopMode === 'range'}
					<rect x="3" y="7" width="18" height="10" rx="2" />
					<line x1="6" y1="12" x2="9" y2="12" stroke-width="3" />
					<line x1="15" y1="12" x2="18" y2="12" stroke-width="3" />
				{:else}
					<path d="M17 1l4 4-4 4" />
					<path d="M3 11V9a4 4 0 0 1 4-4h14" />
					<path d="M7 23l-4-4 4-4" />
					<path d="M21 13v2a4 4 0 0 1-4 4H3" />
				{/if}
			</svg>
		</button>
	</div>

	<div class="secondary-controls">
		<div class="speed-control">
			<button
				class="control-btn speed-btn"
				on:click|stopPropagation={toggleSpeedMenu}
				title={playerState ? `播放速度: ${formatPlaybackRate(playerState.playbackRate)}` : '播放速度'}
			>
				{playerState ? formatPlaybackRate(playerState.playbackRate) : '1.0x'}
			</button>

			{#if showSpeedMenu}
				<div class="speed-menu" role="none" on:click|stopPropagation>
					{#each playbackSpeedOptions as rate}
						<button
							class="speed-option"
							class:active={playerState?.playbackRate === rate}
							on:click={() => setPlaybackRate(rate)}
						>
							{formatPlaybackRate(rate)}
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<div class="volume-control">
			<button
				class="control-btn volume-btn"
				on:click|stopPropagation={toggleVolumeSlider}
				title={playerState?.isMuted ? '取消静音' : '静音'}
			>
				{#if playerState?.isMuted || playerState?.volume === 0}
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
						<line x1="15.54" y1="8.46" x2="19.07" y2="12" />
						<line x1="19.07" y1="8.46" x2="15.54" y2="12" />
					</svg>
				{:else if playerState?.volume && playerState.volume < 0.5}
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
						<path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
					</svg>
				{:else}
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
						<path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
					</svg>
				{/if}
			</button>

			{#if showVolumeSlider}
				<div class="volume-slider" role="none" on:click|stopPropagation>
					<input
						type="range"
						min="0"
						max="1"
						step="0.01"
						value={playerState?.volume ?? 0.7}
						on:input={handleVolumeChange}
					/>
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	.playback-controls {
		display: flex;
		flex-direction: column;
		gap: 12px;
		width: 100%;
	}

	.main-controls {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 16px;
	}

	.secondary-controls {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 8px;
	}

	.control-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: var(--bg-card);
		color: var(--text-secondary);
		transition: all var(--transition-fast);
		border: none;
		cursor: pointer;
		padding: 0;
	}

	.control-btn:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
		transform: scale(1.05);
	}

	.control-btn:active {
		transform: scale(0.95);
	}

	.control-btn.active {
		color: var(--accent-primary);
		background: rgba(233, 69, 96, 0.1);
	}

	.play-btn {
		width: 56px;
		height: 56px;
		background: var(--accent-gradient);
		color: white;
		box-shadow: var(--shadow-md);
	}

	.play-btn:hover {
		transform: scale(1.1);
		box-shadow: var(--shadow-lg);
	}

	.speed-btn {
		font-size: 12px;
		font-weight: 600;
		width: auto;
		min-width: 40px;
		padding: 0 8px;
		border-radius: 20px;
	}

	.speed-control,
	.volume-control {
		position: relative;
	}

	.speed-menu,
	.volume-slider {
		position: absolute;
		bottom: 100%;
		left: 50%;
		transform: translateX(-50%);
		margin-bottom: 8px;
		background: var(--bg-secondary);
		border-radius: var(--border-radius-sm);
		box-shadow: var(--shadow-lg);
		padding: 8px;
		z-index: 100;
	}

	.speed-menu {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.speed-option {
		padding: 6px 12px;
		border-radius: 4px;
		background: transparent;
		border: none;
		color: var(--text-secondary);
		font-size: 12px;
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.speed-option:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
	}

	.speed-option.active {
		background: var(--accent-primary);
		color: white;
	}

	.volume-slider {
		padding: 12px;
	}

	.volume-slider input[type='range'] {
		width: 120px;
	}

	@media (max-width: 768px) {
		.main-controls {
			gap: 12px;
		}

		.control-btn {
			width: 36px;
			height: 36px;
		}

		.play-btn {
			width: 48px;
			height: 48px;
		}

		.secondary-controls {
			display: none;
		}
	}
</style>
