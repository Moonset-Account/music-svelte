// 歌曲类型定义
export interface Song {
	id: string;
	title: string;
	artist: string;
	album: string;
	cover: string;
	audioUrl: string;
	duration: number;
	lyrics?: LyricLine[];
	waveformData?: number[];
}

// 歌词行类型定义
export interface LyricLine {
	time: number;
	text: string;
	translation?: string;
}

// 播放状态类型
export type PlaybackState = 'idle' | 'playing' | 'paused' | 'loading';

// 循环模式类型
export type LoopMode = 'none' | 'all' | 'one' | 'range';

// 主题模式类型
export type ThemeMode = 'dark' | 'light';

// 区间循环类型
export interface LoopRange {
	start: number;
	end: number;
}

// 播放历史项
export interface PlayHistoryItem {
	song: Song;
	timestamp: number;
}

// 快捷键配置
export interface KeyboardShortcuts {
	playPause: string;
	previous: string;
	next: string;
	volumeUp: string;
	volumeDown: string;
	mute: string;
	seekForward: string;
	seekBackward: string;
	toggleShuffle: string;
	toggleLoop: string;
	toggleMiniPlayer: string;
}

// 移动端手势配置
export interface GestureConfig {
	swipeLeft: string;
	swipeRight: string;
	tap: string;
	doubleTap: string;
	longPress: string;
}

// 播放器状态
export interface PlayerState {
	// 当前播放的歌曲
	currentSong: Song | null;
	// 播放状态
	playbackState: PlaybackState;
	// 当前播放时间
	currentTime: number;
	// 总时长
	duration: number;
	// 音量
	volume: number;
	// 是否静音
	isMuted: boolean;
	// 播放速度
	playbackRate: number;
	// 循环模式
	loopMode: LoopMode;
	// 是否随机播放
	isShuffled: boolean;
	// 区间循环
	loopRange: LoopRange | null;
	// 播放列表
	playlist: Song[];
	// 当前播放索引
	currentIndex: number;
	// 播放历史
	playHistory: PlayHistoryItem[];
	// 主题模式
	themeMode: ThemeMode;
	// 是否为迷你播放器模式
	isMiniPlayer: boolean;
	// 当前歌词行索引
	currentLyricIndex: number;
	// 是否显示歌词
	showLyrics: boolean;
	// 是否显示播放列表
	showPlaylist: boolean;
	// 是否显示波形
	showWaveform: boolean;
}

// 播放器动作
export type PlayerAction =
	| { type: 'SET_CURRENT_SONG'; payload: Song | null }
	| { type: 'SET_PLAYBACK_STATE'; payload: PlaybackState }
	| { type: 'SET_CURRENT_TIME'; payload: number }
	| { type: 'SET_DURATION'; payload: number }
	| { type: 'SET_VOLUME'; payload: number }
	| { type: 'SET_MUTED'; payload: boolean }
	| { type: 'SET_PLAYBACK_RATE'; payload: number }
	| { type: 'SET_LOOP_MODE'; payload: LoopMode }
	| { type: 'SET_SHUFFLED'; payload: boolean }
	| { type: 'SET_LOOP_RANGE'; payload: LoopRange | null }
	| { type: 'SET_PLAYLIST'; payload: Song[] }
	| { type: 'SET_CURRENT_INDEX'; payload: number }
	| { type: 'ADD_TO_HISTORY'; payload: PlayHistoryItem }
	| { type: 'SET_THEME_MODE'; payload: ThemeMode }
	| { type: 'SET_MINI_PLAYER'; payload: boolean }
	| { type: 'SET_CURRENT_LYRIC_INDEX'; payload: number }
	| { type: 'SET_SHOW_LYRICS'; payload: boolean }
	| { type: 'SET_SHOW_PLAYLIST'; payload: boolean }
	| { type: 'SET_SHOW_WAVEFORM'; payload: boolean }
	| { type: 'PLAY_NEXT' }
	| { type: 'PLAY_PREVIOUS' }
	| { type: 'TOGGLE_PLAY_PAUSE' }
	| { type: 'RESET_STATE' };

// 快捷键映射
export const DEFAULT_SHORTCUTS: KeyboardShortcuts = {
	playPause: 'Space',
	previous: 'ArrowLeft',
	next: 'ArrowRight',
	volumeUp: 'ArrowUp',
	volumeDown: 'ArrowDown',
	mute: 'KeyM',
	seekForward: 'KeyF',
	seekBackward: 'KeyB',
	toggleShuffle: 'KeyS',
	toggleLoop: 'KeyL',
	toggleMiniPlayer: 'KeyP'
};

// 手势配置
export const DEFAULT_GESTURES: GestureConfig = {
	swipeLeft: 'next',
	swipeRight: 'previous',
	tap: 'playPause',
	doubleTap: 'like',
	longPress: 'menu'
};

// 默认播放状态
export const DEFAULT_PLAYER_STATE: PlayerState = {
	currentSong: null,
	playbackState: 'idle',
	currentTime: 0,
	duration: 0,
	volume: 0.7,
	isMuted: false,
	playbackRate: 1.0,
	loopMode: 'none',
	isShuffled: false,
	loopRange: null,
	playlist: [],
	currentIndex: -1,
	playHistory: [],
	themeMode: 'dark',
	isMiniPlayer: false,
	currentLyricIndex: -1,
	showLyrics: true,
	showPlaylist: true,
	showWaveform: true
};
