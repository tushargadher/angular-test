import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Todo, TodoResponse } from './todo.model';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private http = inject(HttpClient);
  private apiUrl = 'https://dummyjson.com/todos';

  private todosState = signal<Todo[]>([]);
  todos = this.todosState.asReadonly();

  readonly pageSize = 10;
  currentPage = signal(1);
  total = signal(0);
  totalPages = computed(() => Math.ceil(this.total() / this.pageSize));

  loadTodos(page = 1): void {
    const skip = (page - 1) * this.pageSize;

    this.http
      .get<TodoResponse>(`${this.apiUrl}?limit=${this.pageSize}&skip=${skip}`)
      .subscribe((res) => {
        this.todosState.set(res.todos);
        this.total.set(res.total);
        this.currentPage.set(page);
      });
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.loadTodos(this.currentPage() + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1) {
      this.loadTodos(this.currentPage() - 1);
    }
  }

  addTodo(text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;

    this.http
      .post<Todo>(`${this.apiUrl}/add`, {
        todo: trimmed,
        completed: false,
        userId: 1,
      })
      .subscribe((newTodo) => {
        const created = { ...newTodo, id: Date.now() };
        this.todosState.update((list) => [created, ...list]);
        this.total.update((t) => t + 1);
      });
  }

  toggleTodo(id: number): void {
    const target = this.todosState().find((t) => t.id === id);
    if (!target) return;

    const updatedStatus = !target.completed;

    this.todosState.update((list) =>
      list.map((item) =>
        item.id === id ? { ...item, completed: updatedStatus } : item
      )
    );

    if (id <= 254) {
      this.http
        .put<Todo>(`${this.apiUrl}/${id}`, { completed: updatedStatus })
        .subscribe();
    }
  }

  updateTodo(id: number, newText: string): void {
    const trimmed = newText.trim();
    if (!trimmed) return;

    this.todosState.update((list) =>
      list.map((item) =>
        item.id === id ? { ...item, todo: trimmed } : item
      )
    );

    if (id <= 254) {
      this.http
        .put<Todo>(`${this.apiUrl}/${id}`, { todo: trimmed })
        .subscribe();
    }
  }

  deleteTodo(id: number): void {
    this.todosState.update((list) => list.filter((item) => item.id !== id));
    this.total.update((t) => Math.max(0, t - 1));

    if (id <= 254) {
      this.http.delete<Todo>(`${this.apiUrl}/${id}`).subscribe();
    }
  }
}
