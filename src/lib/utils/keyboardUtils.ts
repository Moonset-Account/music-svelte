import type { KeyboardShortcuts } from '../types';
import { DEFAULT_SHORTCUTS } from '../types';

// 快捷键处理器类型
export type ShortcutHandler = () => void;

// 快捷键映射
interface ShortcutMap {
	[key: string]: {
		handler: ShortcutHandler;
		description: string;
	};
}

// 键盘快捷键管理器
export class KeyboardShortcutManager {
	private shortcuts: ShortcutMap = {};
	private isEnabled: boolean = true;
	private registeredKeys: Set<string> = new Set();

	constructor() {
		this.initDefaultShortcuts();
	}

	// 初始化默认快捷键
	private initDefaultShortcuts(): void {
		// 这里会在组件中绑定具体的处理函数
	}

	// 注册快捷键
	register(
		key: string,
		handler: ShortcutHandler,
		description: string = ''
	): void {
		this.shortcuts[key] = { handler, description };
		this.registeredKeys.add(key);
	}

	// 注销快捷键
	unregister(key: string): void {
		delete this.shortcuts[key];
		this.registeredKeys.delete(key);
	}

	// 处理键盘事件
	handleKeyDown(event: KeyboardEvent): void {
		if (!this.isEnabled) return;

		// 忽略输入框和文本区域的按键
		const target = event.target as HTMLElement;
		if (
			target.tagName === 'INPUT' ||
			target.tagName === 'TEXTAREA' ||
			target.isContentEditable
		) {
			return;
		}

		const key = this.normalizeKey(event);
		const shortcut = this.shortcuts[key];

		if (shortcut) {
			event.preventDefault();
			event.stopPropagation();
			shortcut.handler();
		}
	}

	// 标准化按键码
	private normalizeKey(event: KeyboardEvent): string {
		const parts: string[] = [];

		if (event.ctrlKey) parts.push('Ctrl');
		if (event.altKey) parts.push('Alt');
		if (event.shiftKey) parts.push('Shift');
		if (event.metaKey) parts.push('Meta');

		// 特殊键映射
		const keyMap: Record<string, string> = {
			' ': 'Space',
			ArrowUp: 'ArrowUp',
			ArrowDown: 'ArrowDown',
			ArrowLeft: 'ArrowLeft',
			ArrowRight: 'ArrowRight',
			Enter: 'Enter',
			Escape: 'Escape',
			Backspace: 'Backspace',
			Delete: 'Delete',
			Tab: 'Tab'
		};

		let key = event.key;
		if (keyMap[key]) {
			key = keyMap[key];
		} else if (key.length === 1) {
			// 单个字符，转换为大写
			key = 'Key' + key.toUpperCase();
		}

		parts.push(key);

		return parts.join('+');
	}

	// 启用/禁用快捷键
	setEnabled(enabled: boolean): void {
		this.isEnabled = enabled;
	}

	// 获取所有注册的快捷键
	getAllShortcuts(): { key: string; description: string }[] {
		return Object.entries(this.shortcuts).map(([key, value]) => ({
			key,
			description: value.description
		}));
	}

	// 销毁
	destroy(): void {
		this.shortcuts = {};
		this.registeredKeys.clear();
	}
}

// 创建默认的快捷键管理器
export const keyboardManager = new KeyboardShortcutManager();

// 常用的快捷键组合
export const SHORTCUT_DESCRIPTIONS: Record<keyof KeyboardShortcuts, string> = {
	playPause: '播放/暂停',
	previous: '上一首',
	next: '下一首',
	volumeUp: '音量增加',
	volumeDown: '音量减少',
	mute: '静音/取消静音',
	seekForward: '快进 10 秒',
	seekBackward: '快退 10 秒',
	toggleShuffle: '切换随机播放',
	toggleLoop: '切换循环模式',
	toggleMiniPlayer: '切换迷你播放器模式'
};
