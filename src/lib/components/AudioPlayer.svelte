<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { playerStore } from '../store/playerStore';
	import { sampleSongs } from '../data/sampleData';
	import { getCurrentLyricIndex } from '../utils/lyricsUtils';
	import { keyboardManager } from '../utils/keyboardUtils';
	import type { Song, PlayerState } from '../types';

	let audioElement: HTMLAudioElement;
	let playerState: PlayerState;

	const unsubscribe = playerStore.subscribe(value => {
		playerState = value;
	});

	onMount(() => {
		playerStore.setPlaylist(sampleSongs);

		keyboardManager.register('Space', () => {
			playerStore.togglePlayPause();
		}, '播放/暂停');

		keyboardManager.register('ArrowLeft', () => {
			if (event && (event as KeyboardEvent).ctrlKey) {
				playerStore.playPrevious();
			} else {
				playerStore.seekBackward(5);
			}
		}, '快退 5 秒');

		keyboardManager.register('ArrowRight', () => {
			if (event && (event as KeyboardEvent).ctrlKey) {
				playerStore.playNext();
			} else {
				playerStore.seekForward(5);
			}
		}, '快进 5 秒');

		keyboardManager.register('ArrowUp', () => {
			playerStore.setVolume(playerState.volume + 0.1);
		}, '音量增加');

		keyboardManager.register('ArrowDown', () => {
			playerStore.setVolume(playerState.volume - 0.1);
		}, '音量减少');

		keyboardManager.register('KeyM', () => {
			playerStore.toggleMute();
		}, '静音/取消静音');

		keyboardManager.register('KeyS', () => {
			playerStore.toggleShuffle();
		}, '切换随机播放');

		keyboardManager.register('KeyL', () => {
			playerStore.toggleLoopMode();
		}, '切换循环模式');

		const handleKeyDown = (e: KeyboardEvent) => {
			keyboardManager.handleKeyDown(e);
		};

		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
	});

	function handleTimeUpdate() {
		if (audioElement) {
			playerStore.setCurrentTime(audioElement.currentTime);

			if (playerState.currentSong?.lyrics) {
				const lyricIndex = getCurrentLyricIndex(
					playerState.currentSong.lyrics,
					audioElement.currentTime
				);
				if (lyricIndex !== playerState.currentLyricIndex) {
					playerStore.setCurrentLyricIndex(lyricIndex);
				}
			}

			if (playerState.loopMode === 'range' && playerState.loopRange) {
				if (audioElement.currentTime >= playerState.loopRange.end) {
					audioElement.currentTime = playerState.loopRange.start;
				}
			}
		}
	}

	function handleLoadedMetadata() {
		if (audioElement) {
			playerStore.setDuration(audioElement.duration);
			
			if (playerState.currentSong) {
				playerStore.update(s => {
					const newPlaylist = [...s.playlist];
					if (s.currentIndex >= 0 && s.currentIndex < newPlaylist.length) {
						newPlaylist[s.currentIndex] = {
							...newPlaylist[s.currentIndex],
							duration: audioElement.duration
						};
					}
					return { ...s, playlist: newPlaylist };
				});
			}
		}
	}

	function handleEnded() {
		if (playerState.loopMode === 'one') {
			audioElement.currentTime = 0;
			audioElement.play();
		} else {
			playerStore.playNext();
		}
	}

	function handlePlay() {
		playerStore.setPlaybackState('playing');
	}

	function handlePause() {
		playerStore.setPlaybackState('paused');
	}

	function handleWaiting() {
		playerStore.setPlaybackState('loading');
	}

	function handleCanPlay() {
		if (playerState.playbackState === 'loading') {
			audioElement.play().catch(e => console.log('Play error:', e));
		}
	}

	function togglePlayPause() {
		if (!playerState.currentSong) {
			if (playerState.playlist.length > 0) {
				playerStore.playIndex(0);
			}
			return;
		}

		if (playerState.playbackState === 'playing') {
			audioElement.pause();
		} else {
			audioElement.play();
		}
	}

	function playSong(index: number) {
		playerStore.playIndex(index);
	}

	$: playbackState = playerState.playbackState;
	$: currentSong = playerState.currentSong;

	$: if (currentSong && audioElement) {
		if (audioElement.src !== currentSong.audioUrl) {
			audioElement.src = currentSong.audioUrl;
			audioElement.load();
		}

		if (playbackState === 'playing') {
			audioElement.play().catch(e => console.log('Play error:', e));
		} else if (playbackState === 'paused') {
			audioElement.pause();
		}
	}

	$: if (audioElement) {
		audioElement.volume = playerState.isMuted ? 0 : playerState.volume;
	}

	$: if (audioElement) {
		audioElement.playbackRate = playerState.playbackRate;
	}

	$: if (audioElement && playerState.currentTime !== audioElement.currentTime) {
		if (Math.abs(playerState.currentTime - audioElement.currentTime) > 0.5) {
			audioElement.currentTime = playerState.currentTime;
		}
	}

	onDestroy(() => {
		unsubscribe();
	});
</script>

<audio
	{...$$restProps}
	bind:this={audioElement}
	preload="metadata"
	on:timeupdate={handleTimeUpdate}
	on:loadedmetadata={handleLoadedMetadata}
	on:ended={handleEnded}
	on:play={handlePlay}
	on:pause={handlePause}
	on:waiting={handleWaiting}
	on:canplay={handleCanPlay}
/>

<slot
	{togglePlayPause}
	{playSong}
	playerState={playerState}
	{audioElement}
/>
