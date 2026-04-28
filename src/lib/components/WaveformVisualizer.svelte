<script lang="ts">
	import { onMount, onDestroy, afterUpdate } from 'svelte';
	import { playerStore } from '../store/playerStore';
	import { generateMockWaveform } from '../utils/audioUtils';
	import type { PlayerState } from '../types';

	let playerState: PlayerState;

	const unsubscribe = playerStore.subscribe(value => {
		playerState = value;
	});

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D;
	let canvasWidth = 0;
	let canvasHeight = 0;
	let waveformData: number[] = [];
	let animationFrame: number;

	$: currentTime = playerState?.currentTime ?? 0;
	$: duration = playerState?.duration ?? 0;
	$: progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

	$: if (playerState?.currentSong) {
		waveformData = playerState.currentSong.waveformData || generateMockWaveform(100);
	}

	onMount(() => {
		if (canvas) {
			ctx = canvas.getContext('2d')!;
			resizeCanvas();
			window.addEventListener('resize', resizeCanvas);
		}

		startAnimation();
	});

	afterUpdate(() => {
		if (ctx) {
			resizeCanvas();
		}
	});

	function resizeCanvas() {
		if (!canvas) return;

		const rect = canvas.getBoundingClientRect();
		const dpr = window.devicePixelRatio || 1;

		canvasWidth = rect.width * dpr;
		canvasHeight = rect.height * dpr;

		canvas.width = canvasWidth;
		canvas.height = canvasHeight;

		ctx = canvas.getContext('2d')!;
		ctx.scale(dpr, dpr);
	}

	function startAnimation() {
		const animate = () => {
			drawWaveform();
			animationFrame = requestAnimationFrame(animate);
		};

		animate();
	}

	function drawWaveform() {
		if (!ctx || waveformData.length === 0) return;

		const rect = canvas.getBoundingClientRect();
		const width = rect.width;
		const height = rect.height;

		ctx.clearRect(0, 0, width, height);

		const barCount = waveformData.length;
		const barWidth = width / barCount;
		const barGap = 2;
		const actualBarWidth = Math.max(1, barWidth - barGap);

		const progressX = (progressPercent / 100) * width;

		for (let i = 0; i < barCount; i++) {
			const barHeight = waveformData[i] * height * 0.8;
			const x = i * barWidth;
			const y = (height - barHeight) / 2;

			const isPlayed = x + actualBarWidth / 2 <= progressX;

			ctx.beginPath();
			ctx.roundRect(
				x + barGap / 2,
				y,
				actualBarWidth,
				barHeight,
				actualBarWidth / 2
			);

			if (isPlayed) {
				const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
				gradient.addColorStop(0, '#e94560');
				gradient.addColorStop(1, '#ff6b6b');
				ctx.fillStyle = gradient;
			} else {
				ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
			}

			ctx.fill();
		}

		if (progressX > 0 && progressX <= width) {
			ctx.beginPath();
			ctx.moveTo(progressX, 0);
			ctx.lineTo(progressX, height);
			ctx.strokeStyle = '#e94560';
			ctx.lineWidth = 2;
			ctx.stroke();

			ctx.beginPath();
			ctx.arc(progressX, height / 2, 6, 0, Math.PI * 2);
			ctx.fillStyle = '#e94560';
			ctx.fill();
			ctx.strokeStyle = '#fff';
			ctx.lineWidth = 2;
			ctx.stroke();
		}
	}

	function handleCanvasClick(e: MouseEvent) {
		if (duration === 0) return;

		const rect = canvas.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const percent = x / rect.width;
		const newTime = percent * duration;

		playerStore.setCurrentTime(newTime);
	}

	onDestroy(() => {
		unsubscribe();
		window.removeEventListener('resize', resizeCanvas);
		if (animationFrame) {
			cancelAnimationFrame(animationFrame);
		}
	});
</script>

<div class="waveform-visualizer">
	<canvas
		bind:this={canvas}
		class="waveform-canvas"
		on:click={handleCanvasClick}
		aria-label="波形可视化"
	/>
</div>

<style>
	.waveform-visualizer {
		width: 100%;
		height: 100%;
		min-height: 80px;
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;
	}

	.waveform-canvas {
		width: 100%;
		height: 100%;
		cursor: pointer;
	}

	@media (max-width: 768px) {
		.waveform-visualizer {
			min-height: 60px;
		}
	}
</style>
