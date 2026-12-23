import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';

@Component({
  imports: [RouterOutlet, Dashboard],
  selector: 'app-root',
  styleUrl: './app.css',
  template: `
    <app-dashboard />
    <router-outlet />
  `,
})
export class App {
  protected readonly title = signal('todo-app');
}
