import type { LyricLine } from '../types';

// 解析 LRC 格式歌词
export function parseLRC(lrcText: string): LyricLine[] {
	const lines = lrcText.split('\n');
	const lyrics: LyricLine[] = [];
	const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/;

	for (const line of lines) {
		const trimmedLine = line.trim();
		if (!trimmedLine) continue;

		const match = trimmedLine.match(timeRegex);
		if (match) {
			const minutes = parseInt(match[1], 10);
			const seconds = parseInt(match[2], 10);
			const milliseconds = parseInt(match[3].padEnd(3, '0'), 10);
			const time = minutes * 60 + seconds + milliseconds / 1000;
			const text = trimmedLine.replace(timeRegex, '').trim();

			if (text) {
				lyrics.push({ time, text });
			}
		}
	}

	// 按时间排序
	return lyrics.sort((a, b) => a.time - b.time);
}

// 根据当前时间获取当前歌词行索引
export function getCurrentLyricIndex(
	lyrics: LyricLine[],
	currentTime: number
): number {
	if (!lyrics || lyrics.length === 0) return -1;

	// 二分查找当前歌词
	let low = 0;
	let high = lyrics.length - 1;
	let currentIndex = -1;

	while (low <= high) {
		const mid = Math.floor((low + high) / 2);
		
		if (lyrics[mid].time <= currentTime) {
			currentIndex = mid;
			low = mid + 1;
		} else {
			high = mid - 1;
		}
	}

	return currentIndex;
}

// 格式化时间为 MM:SS 格式
export function formatTime(seconds: number): string {
	if (!seconds || isNaN(seconds)) return '0:00';
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// 格式化时间为 MM:SS.mmm 格式
export function formatTimeWithMs(seconds: number): string {
	if (!seconds || isNaN(seconds)) return '0:00.000';
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	const ms = Math.floor((seconds % 1) * 1000);
	return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
}

// 计算歌词滚动位置
export function calculateLyricScrollPosition(
	currentIndex: number,
	containerHeight: number,
	lineHeight: number
): number {
	if (currentIndex < 0) return 0;

	// 当前歌词行应该居中显示
	const centerOffset = containerHeight / 2 - lineHeight / 2;
	const scrollPosition = currentIndex * lineHeight - centerOffset;

	// 确保不会滚动到负数
	return Math.max(0, scrollPosition);
}

// 生成示例 LRC 歌词（用于测试）
export function generateSampleLRC(): string {
	return `[00:00.00] 在这个寂静的夜晚
[00:03.50] 星光洒满了整个天空
[00:07.20] 我独自走在这条路上
[00:11.00] 回想着我们的过去
[00:15.50] 那些美好的时光
[00:19.80] 如今已随风飘散
[00:24.20] 但我依然相信
[00:28.50] 爱情会再次降临
[00:33.00] 在不远的未来
[00:37.50] 我们会再次相遇
[00:42.00] 当那一天到来
[00:46.50] 我会紧紧抱住你
[00:51.00] 再也不让你离开
[00:55.50] 直到永远`;
}
