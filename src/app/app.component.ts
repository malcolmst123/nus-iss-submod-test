import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { SnipApiService, SnipLink } from './snip-api.service';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly api = inject(SnipApiService);

  readonly urlInput = signal('');
  readonly links = signal<SnipLink[]>([]);
  readonly createdLink = signal<SnipLink | null>(null);
  readonly error = signal<string | null>(null);
  readonly loading = signal(false);

  constructor() {
    this.refreshLinks();
  }

  onInput(value: string): void {
    this.urlInput.set(value.trim());
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    const url = this.urlInput();

    if (!this.isValidHttpUrl(url)) {
      this.error.set('Enter a valid http or https URL.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.api.createLink(url).subscribe({
      next: (link) => {
        this.createdLink.set(link);
        this.urlInput.set('');
        this.refreshLinks();
      },
      error: (err) => {
        this.error.set(this.messageFromError(err));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  private refreshLinks(): void {
    this.api.listLinks().subscribe({
      next: (items) => {
        this.links.set(items);
      },
      error: (err) => {
        this.error.set(this.messageFromError(err));
      },
    });
  }

  private isValidHttpUrl(value: string): boolean {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private messageFromError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const apiMessage = err.error?.error;
      if (typeof apiMessage === 'string' && apiMessage.length > 0) {
        return apiMessage;
      }
      if (err.status === 0) {
        return 'Cannot reach backend at http://localhost:3000.';
      }
      return `Request failed (${err.status}).`;
    }

    return 'Unexpected error occurred.';
  }
}
