// 音频上下文实例
let audioContext: AudioContext | null = null;

// 获取音频上下文
export function getAudioContext(): AudioContext | null {
	if (!audioContext) {
		const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
		if (AudioContextClass) {
			audioContext = new AudioContextClass();
		} else {
			console.warn('Web Audio API is not supported in this browser');
			return null;
		}
	}
	return audioContext;
}

// 分析音频并生成波形数据
export async function analyzeAudio(
	audioUrl: string,
	numPoints: number = 100
): Promise<number[]> {
	const context = getAudioContext();

	if (!context) {
		console.warn('AudioContext not available, returning mock waveform');
		return generateMockWaveform(numPoints);
	}

	try {
		// 加载音频文件
		const response = await fetch(audioUrl);
		const arrayBuffer = await response.arrayBuffer();
		const audioBuffer = await context.decodeAudioData(arrayBuffer);

		// 提取声道数据
		const channelData = audioBuffer.getChannelData(0);
		const samplesPerPoint = Math.floor(channelData.length / numPoints);
		const waveformData: number[] = [];

		// 计算每个点的 RMS 值
		for (let i = 0; i < numPoints; i++) {
			const start = i * samplesPerPoint;
			const end = start + samplesPerPoint;
			let sum = 0;
			let count = 0;

			for (let j = start; j < end && j < channelData.length; j++) {
				sum += channelData[j] * channelData[j];
				count++;
			}

			// 计算 RMS 并归一化
			const rms = count > 0 ? Math.sqrt(sum / count) : 0;
			waveformData.push(Math.min(1, rms * 2));
		}

		// 归一化到 0-1 范围
		const maxValue = Math.max(...waveformData);
		if (maxValue > 0) {
			return waveformData.map(v => v / maxValue);
		}

		return waveformData;
	} catch (error) {
		console.error('Error analyzing audio:', error);
		// 返回模拟数据
		return generateMockWaveform(numPoints);
	}
}

// 生成模拟波形数据
export function generateMockWaveform(length: number = 100): number[] {
	const data: number[] = [];
	for (let i = 0; i < length; i++) {
		// 生成带有一些规律性的随机数据
		const baseValue = Math.random() * 0.6 + 0.2;
		// 添加正弦波模式，使波形看起来更自然
		const patternValue = Math.sin(i * 0.1) * 0.15 + Math.sin(i * 0.05) * 0.1;
		data.push(Math.max(0.1, Math.min(1, baseValue + patternValue)));
	}
	return data;
}

// 格式化时间显示
export function formatTime(seconds: number): string {
	if (!seconds || isNaN(seconds)) return '0:00';
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// 格式化时间（包含毫秒）
export function formatTimeWithMs(seconds: number): string {
	if (!seconds || isNaN(seconds)) return '0:00.000';
	const mins = Math.floor(seconds / 60);
	const secs = Math.floor(seconds % 60);
	const ms = Math.floor((seconds % 1) * 1000);
	return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
}

// 解析时间字符串（如 "3:45"）为秒数
export function parseTime(timeString: string): number {
	const parts = timeString.split(':');
	if (parts.length === 2) {
		const minutes = parseInt(parts[0], 10);
		const seconds = parseFloat(parts[1]);
		if (!isNaN(minutes) && !isNaN(seconds)) {
			return minutes * 60 + seconds;
		}
	}
	return 0;
}

// 音量渐变效果
export function fadeVolume(
	audioElement: HTMLAudioElement,
	targetVolume: number,
	duration: number = 500
): Promise<void> {
	return new Promise((resolve) => {
		const startVolume = audioElement.volume;
		const startTime = performance.now();
		const volumeChange = targetVolume - startVolume;

		function animate(currentTime: number) {
			const elapsed = currentTime - startTime;
			const progress = Math.min(elapsed / duration, 1);

			// 使用缓动函数
			const easeProgress = 1 - Math.pow(1 - progress, 3);
			audioElement.volume = startVolume + volumeChange * easeProgress;

			if (progress < 1) {
				requestAnimationFrame(animate);
			} else {
				audioElement.volume = targetVolume;
				resolve();
			}
		}

		requestAnimationFrame(animate);
	});
}

// 淡入
export function fadeIn(
	audioElement: HTMLAudioElement,
	duration: number = 500,
	targetVolume: number = 1
): Promise<void> {
	audioElement.volume = 0;
	audioElement.play();
	return fadeVolume(audioElement, targetVolume, duration);
}

// 淡出
export function fadeOut(
	audioElement: HTMLAudioElement,
	duration: number = 500
): Promise<void> {
	return fadeVolume(audioElement, 0, duration).then(() => {
		audioElement.pause();
		audioElement.currentTime = 0;
	});
}

// 检查音频格式支持
export function checkAudioFormatSupport(format: string): boolean {
	const audio = document.createElement('audio');
	const canPlay = audio.canPlayType(format);
	return canPlay !== '';
}

// 获取支持的音频格式
export function getSupportedAudioFormats(): string[] {
	const formats: string[] = [];
	const audio = document.createElement('audio');

	const testFormats = [
		'audio/mpeg',
		'audio/mp3',
		'audio/ogg',
		'audio/ogg; codecs="vorbis"',
		'audio/ogg; codecs="opus"',
		'audio/wav',
		'audio/aac',
		'audio/flac',
		'audio/webm'
	];

	for (const format of testFormats) {
		if (audio.canPlayType(format) !== '') {
			formats.push(format);
		}
	}

	return formats;
}

// 估算音频文件大小
export function estimateFileSize(
	duration: number,
	bitrate: number = 128 // kbps
): string {
	const bytes = (bitrate * 1000 * duration) / 8;
	const units = ['B', 'KB', 'MB', 'GB'];
	let size = bytes;
	let unitIndex = 0;

	while (size >= 1024 && unitIndex < units.length - 1) {
		size /= 1024;
		unitIndex++;
	}

	return `${size.toFixed(2)} ${units[unitIndex]}`;
}
