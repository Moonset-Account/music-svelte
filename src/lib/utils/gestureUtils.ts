// 手势类型
export type GestureType = 'tap' | 'doubleTap' | 'longPress' | 'swipe' | 'swipeLeft' | 'swipeRight' | 'swipeUp' | 'swipeDown';

// 手势事件接口
export interface GestureEvent {
	type: GestureType;
	x: number;
	y: number;
	deltaX: number;
	deltaY: number;
	velocity: number;
	target: EventTarget | null;
}

// 手势处理器类型
export type GestureHandler = (event: GestureEvent) => void;

// 手势配置
interface GestureConfig {
	tapThreshold: number; // 点击的最大时间阈值 (ms)
	doubleTapThreshold: number; // 双击的最大时间间隔 (ms)
	longPressThreshold: number; // 长按的最小时间阈值 (ms)
	swipeThreshold: number; // 滑动的最小距离阈值 (px)
	swipeVelocityThreshold: number; // 滑动的最小速度阈值 (px/ms)
}

// 默认配置
const DEFAULT_CONFIG: GestureConfig = {
	tapThreshold: 200,
	doubleTapThreshold: 300,
	longPressThreshold: 500,
	swipeThreshold: 30,
	swipeVelocityThreshold: 0.3
};

// 触摸点记录
interface TouchPoint {
	x: number;
	y: number;
	time: number;
}

// 手势识别器
export class GestureRecognizer {
	private element: HTMLElement;
	private config: GestureConfig;
	private handlers: Map<GestureType, GestureHandler[]> = new Map();

	// 触摸状态
	private startTouch: TouchPoint | null = null;
	private lastTouch: TouchPoint | null = null;
	private touchStartTime: number = 0;
	private longPressTimer: number | null = null;
	private lastTapTime: number = 0;
	private isDragging: boolean = false;

	constructor(element: HTMLElement, config?: Partial<GestureConfig>) {
		this.element = element;
		this.config = { ...DEFAULT_CONFIG, ...config };
		this.bindEvents();
	}

	// 绑定事件
	private bindEvents(): void {
		this.element.addEventListener('touchstart', this.handleTouchStart, { passive: false });
		this.element.addEventListener('touchmove', this.handleTouchMove, { passive: false });
		this.element.addEventListener('touchend', this.handleTouchEnd, { passive: false });
		this.element.addEventListener('touchcancel', this.handleTouchCancel, { passive: false });

		// 鼠标事件模拟（用于桌面端测试）
		this.element.addEventListener('mousedown', this.handleMouseDown);
	}

	// 解绑事件
	unbindEvents(): void {
		this.element.removeEventListener('touchstart', this.handleTouchStart);
		this.element.removeEventListener('touchmove', this.handleTouchMove);
		this.element.removeEventListener('touchend', this.handleTouchEnd);
		this.element.removeEventListener('touchcancel', this.handleTouchCancel);
		this.element.removeEventListener('mousedown', this.handleMouseDown);

		// 清除可能的定时器
		if (this.longPressTimer) {
			clearTimeout(this.longPressTimer);
			this.longPressTimer = null;
		}
	}

	// 处理触摸开始
	private handleTouchStart = (event: TouchEvent): void => {
		const touch = event.touches[0];
		this.startTouch = {
			x: touch.clientX,
			y: touch.clientY,
			time: Date.now()
		};
		this.lastTouch = { ...this.startTouch };
		this.touchStartTime = Date.now();
		this.isDragging = false;

		// 设置长按定时器
		this.longPressTimer = window.setTimeout(() => {
			this.emit('longPress', {
				type: 'longPress',
				x: this.startTouch!.x,
				y: this.startTouch!.y,
				deltaX: 0,
				deltaY: 0,
				velocity: 0,
				target: event.target
			});
		}, this.config.longPressThreshold);
	};

	// 处理触摸移动
	private handleTouchMove = (event: TouchEvent): void => {
		if (!this.startTouch || !this.lastTouch) return;

		const touch = event.touches[0];
		const currentX = touch.clientX;
		const currentY = touch.clientY;
		const currentTime = Date.now();

		// 计算移动距离
		const deltaX = currentX - this.startTouch.x;
		const deltaY = currentY - this.startTouch.y;
		const moveDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

		// 如果移动距离超过阈值，取消长按定时器
		if (moveDistance > 10 && this.longPressTimer) {
			clearTimeout(this.longPressTimer);
			this.longPressTimer = null;
			this.isDragging = true;
		}

		this.lastTouch = {
			x: currentX,
			y: currentY,
			time: currentTime
		};
	};

	// 处理触摸结束
	private handleTouchEnd = (event: TouchEvent): void => {
		if (!this.startTouch || !this.lastTouch) return;

		// 清除长按定时器
		if (this.longPressTimer) {
			clearTimeout(this.longPressTimer);
			this.longPressTimer = null;
		}

		const endTime = Date.now();
		const duration = endTime - this.touchStartTime;

		const deltaX = this.lastTouch.x - this.startTouch.x;
		const deltaY = this.lastTouch.y - this.startTouch.y;
		const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

		// 计算速度
		const velocity = duration > 0 ? distance / duration : 0;

		const eventData = {
			x: this.lastTouch.x,
			y: this.lastTouch.y,
			deltaX,
			deltaY,
			velocity,
			target: event.target
		};

		// 判断手势类型
		if (this.isDragging) {
			// 滑动手势
			if (distance >= this.config.swipeThreshold || velocity >= this.config.swipeVelocityThreshold) {
				this.emit('swipe', { type: 'swipe', ...eventData });

				// 判断滑动方向
				const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
				if (angle >= -45 && angle < 45) {
					this.emit('swipeRight', { type: 'swipeRight', ...eventData });
				} else if (angle >= 45 && angle < 135) {
					this.emit('swipeDown', { type: 'swipeDown', ...eventData });
				} else if (angle >= -135 && angle < -45) {
					this.emit('swipeUp', { type: 'swipeUp', ...eventData });
				} else {
					this.emit('swipeLeft', { type: 'swipeLeft', ...eventData });
				}
			}
		} else if (duration <= this.config.tapThreshold) {
			// 点击手势
			const now = Date.now();
			const timeSinceLastTap = now - this.lastTapTime;

			if (timeSinceLastTap <= this.config.doubleTapThreshold) {
				// 双击
				this.emit('doubleTap', { type: 'doubleTap', ...eventData });
				this.lastTapTime = 0;
			} else {
				// 单击（延迟判断，等待可能的双击）
				setTimeout(() => {
					if (this.lastTapTime === now) {
						this.emit('tap', { type: 'tap', ...eventData });
					}
				}, this.config.doubleTapThreshold);
				this.lastTapTime = now;
			}
		}

		// 重置状态
		this.startTouch = null;
		this.lastTouch = null;
		this.isDragging = false;
	};

	// 处理触摸取消
	private handleTouchCancel = (): void => {
		if (this.longPressTimer) {
			clearTimeout(this.longPressTimer);
			this.longPressTimer = null;
		}
		this.startTouch = null;
		this.lastTouch = null;
		this.isDragging = false;
	};

	// 处理鼠标按下（用于桌面端模拟）
	private handleMouseDown = (event: MouseEvent): void => {
		// 创建模拟的触摸事件
		const mockTouchStart = {
			touches: [{
				clientX: event.clientX,
				clientY: event.clientY
			}],
			target: event.target
		} as unknown as TouchEvent;

		this.handleTouchStart(mockTouchStart);

		// 绑定临时的鼠标移动和释放事件
		const handleMouseMove = (moveEvent: MouseEvent): void => {
			const mockTouchMove = {
				touches: [{
					clientX: moveEvent.clientX,
					clientY: moveEvent.clientY
				}],
				target: moveEvent.target
			} as unknown as TouchEvent;
			this.handleTouchMove(mockTouchMove);
		};

		const handleMouseUp = (upEvent: MouseEvent): void => {
			const mockTouchEnd = {
				changedTouches: [{
					clientX: upEvent.clientX,
					clientY: upEvent.clientY
				}],
				target: upEvent.target
			} as unknown as TouchEvent;
			this.handleTouchEnd(mockTouchEnd);

			document.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseup', handleMouseUp);
		};

		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);
	};

	// 注册手势处理器
	on(type: GestureType, handler: GestureHandler): () => void {
		if (!this.handlers.has(type)) {
			this.handlers.set(type, []);
		}
		const handlers = this.handlers.get(type)!;
		handlers.push(handler);

		// 返回注销函数
		return () => {
			const index = handlers.indexOf(handler);
			if (index > -1) {
				handlers.splice(index, 1);
			}
		};
	}

	// 触发手势事件
	private emit(type: GestureType, event: GestureEvent): void {
		const handlers = this.handlers.get(type);
		if (handlers) {
			handlers.forEach(handler => handler(event));
		}
	}

	// 销毁
	destroy(): void {
		this.unbindEvents();
		this.handlers.clear();
	}
}

// 创建手势识别器的便捷函数
export function createGestureRecognizer(
	element: HTMLElement,
	config?: Partial<GestureConfig>
): GestureRecognizer {
	return new GestureRecognizer(element, config);
}
