import { writable, derived, get } from 'svelte/store';
import type { PlayerState, Song, LoopMode, LoopRange, PlaybackState } from '../types';
import { DEFAULT_PLAYER_STATE } from '../types';

// 播放器状态
const createPlayerStore = () => {
	const { subscribe, set, update } = writable<PlayerState>(DEFAULT_PLAYER_STATE);

	return {
		subscribe,
		set,
		update,

		// 设置当前歌曲
		setCurrentSong: (song: Song | null) => {
			update(state => ({ ...state, currentSong: song }));
		},

		// 设置播放状态
		setPlaybackState: (state: PlaybackState) => {
			update(s => ({ ...s, playbackState: state }));
		},

		// 设置当前时间
		setCurrentTime: (time: number) => {
			update(s => ({ ...s, currentTime: time }));
		},

		// 设置总时长
		setDuration: (duration: number) => {
			update(s => ({ ...s, duration }));
		},

		// 设置音量
		setVolume: (volume: number) => {
			const clampedVolume = Math.max(0, Math.min(1, volume));
			update(s => ({ ...s, volume: clampedVolume, isMuted: false }));
		},

		// 设置静音
		setMuted: (muted: boolean) => {
			update(s => ({ ...s, isMuted: muted }));
		},

		// 切换静音
		toggleMute: () => {
			update(s => ({ ...s, isMuted: !s.isMuted }));
		},

		// 设置播放速度
		setPlaybackRate: (rate: number) => {
			const clampedRate = Math.max(0.25, Math.min(3, rate));
			update(s => ({ ...s, playbackRate: clampedRate }));
		},

		// 设置循环模式
		setLoopMode: (mode: LoopMode) => {
			update(s => ({ ...s, loopMode: mode }));
		},

		// 切换循环模式
		toggleLoopMode: () => {
			const modes: LoopMode[] = ['none', 'all', 'one', 'range'];
			update(s => {
				const currentIndex = modes.indexOf(s.loopMode);
				const nextIndex = (currentIndex + 1) % modes.length;
				return { ...s, loopMode: modes[nextIndex] };
			});
		},

		// 设置随机播放
		setShuffled: (shuffled: boolean) => {
			update(s => ({ ...s, isShuffled: shuffled }));
		},

		// 切换随机播放
		toggleShuffle: () => {
			update(s => ({ ...s, isShuffled: !s.isShuffled }));
		},

		// 设置区间循环
		setLoopRange: (range: LoopRange | null) => {
			update(s => ({ ...s, loopRange: range }));
		},

		// 设置播放列表
		setPlaylist: (songs: Song[]) => {
			update(s => ({ ...s, playlist: songs }));
		},

		// 添加到播放列表
		addToPlaylist: (song: Song) => {
			update(s => ({ ...s, playlist: [...s.playlist, song] }));
		},

		// 从播放列表移除
		removeFromPlaylist: (index: number) => {
			update(s => {
				const newPlaylist = [...s.playlist];
				newPlaylist.splice(index, 1);
				let newIndex = s.currentIndex;
				if (index < s.currentIndex) {
					newIndex--;
				} else if (index === s.currentIndex) {
					newIndex = Math.min(index, newPlaylist.length - 1);
				}
				return { ...s, playlist: newPlaylist, currentIndex: newIndex };
			});
		},

		// 设置当前播放索引
		setCurrentIndex: (index: number) => {
			update(s => {
				const newIndex = Math.max(-1, Math.min(s.playlist.length - 1, index));
				const currentSong = newIndex >= 0 ? s.playlist[newIndex] : null;
				return { ...s, currentIndex: newIndex, currentSong };
			});
		},

		// 播放指定索引的歌曲
		playIndex: (index: number) => {
			update(s => {
				const newIndex = Math.max(-1, Math.min(s.playlist.length - 1, index));
				const currentSong = newIndex >= 0 ? s.playlist[newIndex] : null;
				return {
					...s,
					currentIndex: newIndex,
					currentSong,
					currentTime: 0,
					duration: currentSong?.duration || 0,
					playbackState: 'loading',
					currentLyricIndex: -1
				};
			});
		},

		// 播放下一首
		playNext: () => {
			const state = get(playerStore);
			const { playlist, currentIndex, isShuffled, loopMode } = state;

			if (playlist.length === 0) return;

			let nextIndex: number;

			if (isShuffled) {
				// 随机播放模式，随机选择下一首
				do {
					nextIndex = Math.floor(Math.random() * playlist.length);
				} while (nextIndex === currentIndex && playlist.length > 1);
			} else {
				// 顺序播放模式
				nextIndex = currentIndex + 1;

				if (nextIndex >= playlist.length) {
					if (loopMode === 'all') {
						nextIndex = 0;
					} else {
						// 播放到列表末尾，停止播放
						update(s => ({ ...s, playbackState: 'paused' }));
						return;
					}
				}
			}

			update(s => ({
				...s,
				currentIndex: nextIndex,
				currentSong: playlist[nextIndex],
				currentTime: 0,
				duration: playlist[nextIndex]?.duration || 0,
				playbackState: 'loading',
				currentLyricIndex: -1
			}));
		},

		// 播放上一首
		playPrevious: () => {
			const state = get(playerStore);
			const { playlist, currentIndex, isShuffled, currentTime } = state;

			if (playlist.length === 0) return;

			// 如果当前播放超过 3 秒，则回到当前歌曲开头
			if (currentTime > 3) {
				update(s => ({ ...s, currentTime: 0 }));
				return;
			}

			let previousIndex: number;

			if (isShuffled) {
				// 随机播放模式，随机选择上一首
				do {
					previousIndex = Math.floor(Math.random() * playlist.length);
				} while (previousIndex === currentIndex && playlist.length > 1);
			} else {
				// 顺序播放模式
				previousIndex = currentIndex - 1;

				if (previousIndex < 0) {
					if (get(playerStore).loopMode === 'all') {
						previousIndex = playlist.length - 1;
					} else {
						previousIndex = 0;
					}
				}
			}

			update(s => ({
				...s,
				currentIndex: previousIndex,
				currentSong: playlist[previousIndex],
				currentTime: 0,
				duration: playlist[previousIndex]?.duration || 0,
				playbackState: 'loading',
				currentLyricIndex: -1
			}));
		},

		// 切换播放/暂停
		togglePlayPause: () => {
			const state = get(playerStore);
			if (state.playbackState === 'playing') {
				update(s => ({ ...s, playbackState: 'paused' }));
			} else if (state.playbackState === 'paused' || state.playbackState === 'idle') {
				update(s => ({ ...s, playbackState: 'playing' }));
			}
		},

		// 快进
		seekForward: (seconds: number = 10) => {
			update(s => ({
				...s,
				currentTime: Math.min(s.currentTime + seconds, s.duration)
			}));
		},

		// 快退
		seekBackward: (seconds: number = 10) => {
			update(s => ({
				...s,
				currentTime: Math.max(s.currentTime - seconds, 0)
			}));
		},

		// 设置主题模式
		setThemeMode: (mode: 'dark' | 'light') => {
			update(s => ({ ...s, themeMode: mode }));
			// 同步到 DOM
			if (typeof document !== 'undefined') {
				document.documentElement.setAttribute('data-theme', mode);
			}
		},

		// 切换主题
		toggleTheme: () => {
			const state = get(playerStore);
			const newMode = state.themeMode === 'dark' ? 'light' : 'dark';
			update(s => ({ ...s, themeMode: newMode }));
			if (typeof document !== 'undefined') {
				document.documentElement.setAttribute('data-theme', newMode);
			}
		},

		// 设置迷你播放器模式
		setMiniPlayer: (isMini: boolean) => {
			update(s => ({ ...s, isMiniPlayer: isMini }));
		},

		// 切换迷你播放器模式
		toggleMiniPlayer: () => {
			update(s => ({ ...s, isMiniPlayer: !s.isMiniPlayer }));
		},

		// 设置当前歌词索引
		setCurrentLyricIndex: (index: number) => {
			update(s => ({ ...s, currentLyricIndex: index }));
		},

		// 设置显示歌词
		setShowLyrics: (show: boolean) => {
			update(s => ({ ...s, showLyrics: show }));
		},

		// 设置显示播放列表
		setShowPlaylist: (show: boolean) => {
			update(s => ({ ...s, showPlaylist: show }));
		},

		// 设置显示波形
		setShowWaveform: (show: boolean) => {
			update(s => ({ ...s, showWaveform: show }));
		},

		// 重置状态
		reset: () => {
			set(DEFAULT_PLAYER_STATE);
		}
	};
};

export const playerStore = createPlayerStore();

// 派生状态
export const isPlaying = derived(playerStore, $store => $store.playbackState === 'playing');
export const isPaused = derived(playerStore, $store => $store.playbackState === 'paused');
export const isLoading = derived(playerStore, $store => $store.playbackState === 'loading');
export const hasCurrentSong = derived(playerStore, $store => $store.currentSong !== null);
export const progress = derived(playerStore, $store => {
	if ($store.duration === 0) return 0;
	return ($store.currentTime / $store.duration) * 100;
});
export const formattedCurrentTime = derived(playerStore, $store => formatTime($store.currentTime));
export const formattedDuration = derived(playerStore, $store => formatTime($store.duration));
export const isDarkTheme = derived(playerStore, $store => $store.themeMode === 'dark');
export const hasPlaylist = derived(playerStore, $store => $store.playlist.length > 0);

// 格式化时间
function formatTime(seconds: number): string {
	if (!seconds || isNaN(seconds)) return '0:00';
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	return `${mins}:${secs.toString().padStart(2, '0')}`;
}
