import { Component, OnInit, inject, signal } from '@angular/core';
import { TodoService } from '../fetch-data';
import { Todo } from '../todo.model';

@Component({
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: `./dashboard.html`,
})
export class Dashboard implements OnInit {
  protected todoService = inject(TodoService);
  protected editingId = signal<number | null>(null);

  ngOnInit(): void {
    this.todoService.loadTodos();
  }

  onAdd(input: HTMLInputElement): void {
    if (!input.value.trim()) return;
    this.todoService.addTodo(input.value);
    input.value = '';
  }

  startEdit(item: Todo): void {
    this.editingId.set(item.id);
  }

  saveEdit(id: number, updatedText: string): void {
    if (updatedText.trim()) {
      this.todoService.updateTodo(id, updatedText);
    }
    this.editingId.set(null);
  }

  cancelEdit(): void {
    this.editingId.set(null);
  }
}
