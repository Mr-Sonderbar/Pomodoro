class Model {
	constructor(config = {}) {
		this.config = {
			pomo: config.pomo || 25 * 60,
			short: config.short || 5 * 60,
			long: config.long || 15 * 60
		};

		this.timeLeft = this.config.pomo;
		this.timerInterval = null;
		this.isRunning = false;
		this.currentMode = "pomo";
		this.breakCount = 0;
		this.listeners = [];

		this.tasks = [];
		this.activeTaskId = null;

		this._loadState();
	}

	subscribe(listener) {
		this.listeners.push(listener);
	}

	notify() {
		this._saveState();
		const state = this.getState();
		this.listeners.forEach(listener => listener(state));
	}

	getState() {
		return {
			timeLeft: this.timeLeft,
			isRunning: this.isRunning,
			currentMode: this.currentMode,
			minutes: Math.floor(this.timeLeft / 60),
			seconds: this.timeLeft % 60,
			tasks: this.tasks,
			activeTaskId: this.activeTaskId
		};
	}

	switchMode(mode) {
		if (!this.isRunning) {
			this.currentMode = mode;
			this.timeLeft = this.config[mode];
			this.notify();
		}
	}

	start() {
		this.isRunning = true;
		this.timerInterval = setInterval(() => this.countdown(), 1000);
		this.notify();
	}

	pause() {
		this.isRunning = false;
		clearInterval(this.timerInterval);
		this.notify();
	}

	reset() {
		clearInterval(this.timerInterval);
		this.timeLeft = this.config[this.currentMode];
		this.isRunning = false;
		this.notify();
	}

	nextMode() {
		if (this.currentMode === "pomo") {
			if (this.breakCount % 4 === 3) {
				this.currentMode = "long";
			} else {
				this.currentMode = "short";
			}
			this.timeLeft = this.config[this.currentMode];
			this.breakCount++;
		} else {
			this.currentMode = "pomo";
			this.timeLeft = this.config.pomo;
		}
	}

	countdown() {
		if (this.timeLeft > 0) {
			this.timeLeft--;
			this.notify();
		} else {
			this.onTimerEnd();
		}
	}

	onTimerEnd() {
		clearInterval(this.timerInterval);
		this.isRunning = false;

		if (this.currentMode === "pomo" && this.activeTaskId) {
			const task = this.tasks.find(t => t.id === this.activeTaskId);
			if (task) task.completedPomos++;
		}

		this.nextMode();
		this.notify();
	}

	addTask(title, note, pomos) {
		const newTask = new Task(title, note, pomos);
		this.tasks.push(newTask);
		if (!this.activeTaskId) {
			this.activeTaskId = newTask.id;
		}
		this.notify();
	}

	deleteTask(id) {
		this.tasks = this.tasks.filter(t => t.id !== id);
		if (this.activeTaskId === id) {
			this.activeTaskId = this.tasks.length > 0 ? this.tasks[0].id : null;
		}
		this.notify();
	}

	setActiveTask(id) {
		this.activeTaskId = id;
		this.notify();
	}

	_saveState() {
		try {
			localStorage.setItem("pomodoro_tasks", JSON.stringify(this.tasks));
			localStorage.setItem("pomodoro_activeTaskId", this.activeTaskId || "");
		} catch (_) {}
	}

	_loadState() {
		try {
			const raw = localStorage.getItem("pomodoro_tasks");
			if (raw) {
				const parsed = JSON.parse(raw);
				this.tasks = parsed.map(t => Object.assign(new Task(t.title, t.note, t.pomos), t));
			}
			const activeId = localStorage.getItem("pomodoro_activeTaskId");
			if (activeId && this.tasks.some(t => t.id === activeId)) {
				this.activeTaskId = activeId;
			} else if (this.tasks.length > 0) {
				this.activeTaskId = this.tasks[0].id;
			}
		} catch (_) {}
	}
}
