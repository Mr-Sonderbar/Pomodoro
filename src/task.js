class Task {
	constructor(title, note, pomos) {
		this.id = Date.now().toString();
		this.title = title;
		this.note = note;
		this.completed = false;
		this.completedPomos = 0;
		this.pomos = pomos;
	}
}