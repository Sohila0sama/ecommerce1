import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private _toasts = new Array<{ id: number; message: string; type: 'success' | 'error' | 'info' | 'warning' }>();
  toasts = this._toasts;
  private idCounter = 0;

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success', duration = 3500) {
    const id = ++this.idCounter;
    this._toasts.push({ id, message, type });
    setTimeout(() => this.remove(id), duration);
  }

  remove(id: number) {
    const idx = this._toasts.findIndex(t => t.id === id);
    if (idx > -1) this._toasts.splice(idx, 1);
  }
}
