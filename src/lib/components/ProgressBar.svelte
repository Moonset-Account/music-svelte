<script lang="ts">
	import { playerStore, formattedCurrentTime, formattedDuration } from '../store/playerStore';
	import type { LoopRange, PlayerState } from '../types';
	import { onDestroy } from 'svelte';

	let playerState: PlayerState;
	let formattedTime: string;
	let formattedDur: string;

	const unsubscribePlayer = playerStore.subscribe(value => {
		playerState = value;
	});

	const unsubscribeCurrentTime = formattedCurrentTime.subscribe(value => {
		formattedTime = value;
	});

	const unsubscribeDuration = formattedDuration.subscribe(value => {
		formattedDur = value;
	});

	let progressContainer: HTMLDivElement;
	let isDragging = false;
	let showTooltip = false;
	let tooltipPosition = 0;
	let tooltipTime = '';

	$: progressPercent = playerState?.duration && playerState.duration > 0
		? (playerState.currentTime / playerState.duration) * 100
		: 0;

	$: loopRangeStart = playerState?.loopRange && playerState?.duration && playerState.duration > 0
		? (playerState.loopRange.start / playerState.duration) * 100
		: 0;
	$: loopRangeEnd = playerState?.loopRange && playerState?.duration && playerState.duration > 0
		? (playerState.loopRange.end / playerState.duration) * 100
		: 0;

	function handleMouseDown(e: MouseEvent) {
		isDragging = true;
		updateProgress(e);
		window.addEventListener('mousemove', handleMouseMove);
		window.addEventListener('mouseup', handleMouseUp);
	}

	function handleMouseMove(e: MouseEvent) {
		if (isDragging) {
			updateProgress(e);
		}
		updateTooltip(e);
	}

	function handleMouseUp() {
		isDragging = false;
		window.removeEventListener('mousemove', handleMouseMove);
		window.removeEventListener('mouseup', handleMouseUp);
	}

	function handleTouchStart(e: TouchEvent) {
		isDragging = true;
		const touch = e.touches[0];
		updateProgressFromTouch(touch);
	}

	function handleTouchMove(e: TouchEvent) {
		if (isDragging) {
			const touch = e.touches[0];
			updateProgressFromTouch(touch);
		}
	}

	function handleTouchEnd() {
		isDragging = false;
	}

	function updateProgress(e: MouseEvent) {
		if (!progressContainer || !playerState || playerState.duration === 0) return;

		const rect = progressContainer.getBoundingClientRect();
		const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
		const newTime = percent * playerState.duration;

		playerStore.setCurrentTime(newTime);
	}

	function updateProgressFromTouch(touch: Touch) {
		if (!progressContainer || !playerState || playerState.duration === 0) return;

		const rect = progressContainer.getBoundingClientRect();
		const percent = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
		const newTime = percent * playerState.duration;

		playerStore.setCurrentTime(newTime);
	}

	function updateTooltip(e: MouseEvent) {
		if (!progressContainer || !playerState || playerState.duration === 0) return;

		const rect = progressContainer.getBoundingClientRect();
		const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
		tooltipPosition = percent * 100;
		tooltipTime = formatTime(percent * playerState.duration);
	}

	function formatTime(seconds: number): string {
		const mins = Math.floor(seconds / 60);
		const secs = Math.floor(seconds % 60);
		return `${mins}:${secs.toString().padStart(2, '0')}`;
	}

	let isSettingLoopRange = false;
	let loopRangeStartTemp: number | null = null;

	function handleDoubleClick(e: MouseEvent) {
		if (!playerState) return;

		const rect = progressContainer.getBoundingClientRect();
		const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
		const time = percent * playerState.duration;

		if (loopRangeStartTemp === null) {
			loopRangeStartTemp = time;
		} else {
			const start = Math.min(loopRangeStartTemp, time);
			const end = Math.max(loopRangeStartTemp, time);
			
			if (end - start > 1) {
				playerStore.setLoopRange({ start, end });
				playerStore.setLoopMode('range');
			}
			
			loopRangeStartTemp = null;
		}
	}

	function clearLoopRange() {
		playerStore.setLoopRange(null);
		loopRangeStartTemp = null;
	}

	onDestroy(() => {
		unsubscribePlayer();
		unsubscribeCurrentTime();
		unsubscribeDuration();
	});
</script>

<div class="progress-bar-container">
	<div class="time-display">
		<span class="current-time">{formattedTime}</span>
		<span class="duration">{formattedDur}</span>
	</div>

	<div
		bind:this={progressContainer}
		class="progress-container"
		role="slider"
		tabindex="0"
		aria-valuemin="0"
		aria-valuemax="100"
		aria-valuenow={progressPercent}
		aria-label="播放进度"
		on:mousedown={handleMouseDown}
		on:mouseenter={() => showTooltip = true}
		on:mouseleave={() => showTooltip = false}
		on:dblclick={handleDoubleClick}
		on:touchstart={handleTouchStart}
		on:touchmove={handleTouchMove}
		on:touchend={handleTouchEnd}
	>
		<div class="progress-track">
			{#if playerState?.loopMode === 'range' && playerState?.loopRange}
				<div
					class="loop-range"
					style="left: {loopRangeStart}%; width: {loopRangeEnd - loopRangeStart}%;"
				/>
			{/if}

			<div
				class="progress-fill"
				style="width: {progressPercent}%;"
			/>
		</div>

		<div
			class="progress-thumb"
			style="left: {progressPercent}%;"
			class:dragging={isDragging}
		>
			<div class="thumb-circle" />
		</div>

		{#if loopRangeStartTemp !== null && playerState?.duration && playerState.duration > 0}
			<div
				class="temp-marker"
				style="left: {(loopRangeStartTemp / playerState.duration) * 100}%;"
			>
				<div class="marker-line" />
			</div>
		{/if}

		{#if showTooltip}
			<div
				class="tooltip"
				style="left: {tooltipPosition}%; transform: translateX(-50%);"
			>
				{tooltipTime}
			</div>
		{/if}
	</div>

	{#if playerState?.loopMode === 'range' && playerState?.loopRange}
		<div class="loop-range-info">
			<span class="range-text">
				循环: {formatTime(playerState.loopRange.start)} - {formatTime(playerState.loopRange.end)}
			</span>
			<button class="clear-range-btn" on:click={clearLoopRange}>
				<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<line x1="18" y1="6" x2="6" y2="18" />
					<line x1="6" y1="6" x2="18" y2="18" />
				</svg>
			</button>
		</div>
	{:else if loopRangeStartTemp !== null}
		<div class="loop-range-info setting">
			<span class="range-text">双击设置循环终点</span>
		</div>
	{/if}
</div>

<style>
	.progress-bar-container {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.time-display {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		color: var(--text-muted);
	}

	.current-time {
		color: var(--accent-primary);
	}

	.progress-container {
		position: relative;
		width: 100%;
		height: 8px;
		cursor: pointer;
		padding: 8px 0;
	}

	.progress-track {
		position: relative;
		width: 100%;
		height: 4px;
		background: var(--progress-bg);
		border-radius: 2px;
		overflow: hidden;
	}

	.loop-range {
		position: absolute;
		top: 0;
		height: 100%;
		background: rgba(233, 69, 96, 0.3);
		border-radius: 2px;
	}

	.progress-fill {
		position: absolute;
		top: 0;
		left: 0;
		height: 100%;
		background: var(--accent-gradient);
		border-radius: 2px;
		transition: width 0.1s linear;
	}

	.progress-thumb {
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
		width: 16px;
		height: 16px;
		pointer-events: none;
		transition: transform 0.1s ease;
	}

	.progress-thumb.dragging {
		transform: translate(-50%, -50%) scale(1.2);
	}

	.thumb-circle {
		width: 100%;
		height: 100%;
		background: var(--accent-primary);
		border-radius: 50%;
		border: 2px solid var(--bg-primary);
		box-shadow: var(--shadow-sm);
		opacity: 0;
		transition: opacity 0.15s ease;
	}

	.progress-container:hover .thumb-circle,
	.progress-thumb.dragging .thumb-circle {
		opacity: 1;
	}

	.temp-marker {
		position: absolute;
		top: 50%;
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	.marker-line {
		width: 2px;
		height: 20px;
		background: var(--accent-secondary);
		animation: pulse 1s infinite;
	}

	.tooltip {
		position: absolute;
		bottom: 100%;
		margin-bottom: 8px;
		padding: 4px 8px;
		background: var(--bg-secondary);
		color: var(--text-primary);
		font-size: 12px;
		border-radius: 4px;
		white-space: nowrap;
		pointer-events: none;
		box-shadow: var(--shadow-md);
	}

	.loop-range-info {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 6px 12px;
		background: var(--bg-card);
		border-radius: var(--border-radius-sm);
		font-size: 12px;
		color: var(--text-secondary);
	}

	.loop-range-info.setting {
		justify-content: center;
		background: rgba(233, 69, 96, 0.1);
		color: var(--accent-primary);
	}

	.range-text {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.clear-range-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 20px;
		padding: 0;
		background: transparent;
		border: none;
		color: var(--text-muted);
		cursor: pointer;
		border-radius: 4px;
		transition: all var(--transition-fast);
	}

	.clear-range-btn:hover {
		background: var(--bg-hover);
		color: var(--text-primary);
	}

	@keyframes pulse {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.5; }
	}

	@media (max-width: 768px) {
		.progress-container {
			height: 12px;
		}

		.progress-track {
			height: 6px;
		}

		.thumb-circle {
			opacity: 1;
		}
	}
</style>
