class Controller {
	constructor(model, view) {
		this.model = model;
		this.view = view;

		this.view.bindStartToggle(() => this.toggleTimer());
		this.view.bindResetButton(() => this.model.reset());
		this.view.bindModeSwitch(mode => this.model.switchMode(mode));

		this.view.bindAddTask(({ title, pomos, note }) => {
			this.model.addTask(title, note, pomos);
		});

		this.view.bindDeleteTask(id => this.model.deleteTask(id));
		this.view.bindSetActiveTask(id => this.model.setActiveTask(id));

		this.model.subscribe(state => this.updateView(state));

		this.updateView(this.model.getState());
	}

	toggleTimer() {
		if (!this.model.isRunning) {
			this.model.start();
		} else {
			this.model.pause();
		}
	}

	updateView(state) {
		this.view.updateDisplay(state);
		this.view.updateModeButtons(state);
		this.view.renderTasks(state);
	}
}
