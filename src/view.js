class View {
	constructor() {
		this.timerDisplay = document.getElementById("timer");
		this.startBtn = document.getElementById("startBtn");
		this.resetBtn = document.getElementById("resetBtn");

		this.pomoBtn = document.getElementById("pomoBtn");
		this.shortBtn = document.getElementById("shortBtn");
		this.longBtn = document.getElementById("longBtn");

		this.newTaskAddBtn = document.getElementById("addTaskBtn");
		this.newTaskInput = document.getElementById("newTaskInput");
		this.newTaskPomosInput = document.getElementById("newTaskPomosInput");
		this.newTaskNoteInput = document.getElementById("newTaskNoteInput");
		this.newTaskIncreaseBtn = document.getElementById("newTaskIncreasePomos");
		this.newTaskDecreaseBtn = document.getElementById("newTaskDecreasePomos");

		this._deleteHandler = null;
		this._activeTaskHandler = null;

		this._bindPomoButtons();
	}

	_bindPomoButtons() {
		this.newTaskIncreaseBtn.addEventListener("click", () => {
			this.newTaskPomosInput.value = Math.max(1, parseInt(this.newTaskPomosInput.value || 1) + 1);
		});
		this.newTaskDecreaseBtn.addEventListener("click", () => {
			this.newTaskPomosInput.value = Math.max(1, parseInt(this.newTaskPomosInput.value || 1) - 1);
		});
	}

	bindStartToggle(handler) {
		this.startBtn.addEventListener("click", handler);
	}

	bindResetButton(handler) {
		this.resetBtn.addEventListener("click", handler);
	}

	bindModeSwitch(handler) {
		this.pomoBtn.addEventListener("click", () => handler("pomo"));
		this.shortBtn.addEventListener("click", () => handler("short"));
		this.longBtn.addEventListener("click", () => handler("long"));
	}

	bindAddTask(handler) {
		this.newTaskAddBtn.addEventListener("click", () => {
			const title = this.newTaskInput.value.trim();
			if (!title) return;
			const pomos = Math.max(1, parseInt(this.newTaskPomosInput.value) || 1);
			const note = this.newTaskNoteInput.value.trim();

			handler({ title, pomos, note });

			this.newTaskInput.value = "";
			this.newTaskPomosInput.value = 1;
			this.newTaskNoteInput.value = "";
			this.newTaskInput.focus();
		});

		this.newTaskInput.addEventListener("keydown", (e) => {
			if (e.key === "Enter") this.newTaskAddBtn.click();
		});
	}

	bindDeleteTask(handler) {
		this._deleteHandler = handler;
	}

	bindSetActiveTask(handler) {
		this._activeTaskHandler = handler;
	}

	updateDisplay(state) {
		const { minutes, seconds } = state;
		this.timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
		this.startBtn.textContent = state.isRunning ? "Pause" : "Start";
	}

	updateModeButtons(state) {
		const modeMap = { pomo: this.pomoBtn, short: this.shortBtn, long: this.longBtn };
		Object.entries(modeMap).forEach(([mode, btn]) => {
			btn.classList.toggle("active", mode === state.currentMode);
		});
		document.body.dataset.mode = state.currentMode;
	}

	renderTasks(state) {
		const taskList = document.getElementById("taskList");
		taskList.innerHTML = "";
		state.tasks.forEach(task => {
			const taskItem = this.buildTaskItem(task);
			if (state.activeTaskId === task.id) taskItem.classList.add("active");
			taskList.appendChild(taskItem);
		});
	}

	buildTaskItem(task) {
		const taskItem = document.createElement("li");
		if (task.completed) taskItem.classList.add("completed");

		const wrapper = document.createElement("div");
		wrapper.classList.add("taskItemWrapper");
		taskItem.appendChild(wrapper);

		const checkbox = document.createElement("input");
		checkbox.type = "checkbox";
		checkbox.checked = task.completed;
		checkbox.addEventListener("change", () => {
			task.completed = checkbox.checked;
			taskItem.classList.toggle("completed", task.completed);
		});
		wrapper.appendChild(checkbox);

		const info = document.createElement("div");
		info.classList.add("taskInfo");
		info.addEventListener("click", () => {
			if (this._activeTaskHandler) this._activeTaskHandler(task.id);
		});
		wrapper.appendChild(info);

		const title = document.createElement("span");
		title.classList.add("taskTitle");
		title.textContent = task.title;
		info.appendChild(title);

		const pomos = document.createElement("span");
		pomos.classList.add("taskPomos");
		pomos.textContent = `${task.completedPomos}/${task.pomos}`;
		info.appendChild(pomos);

		if (task.note) {
			const note = document.createElement("p");
			note.classList.add("taskNote");
			note.textContent = task.note;
			info.appendChild(note);
		}

		const deleteBtn = document.createElement("button");
		deleteBtn.classList.add("deleteBtn");
		deleteBtn.textContent = "×";
		deleteBtn.title = "Delete task";
		deleteBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			if (this._deleteHandler) this._deleteHandler(task.id);
		});
		wrapper.appendChild(deleteBtn);

		return taskItem;
	}
}
