import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-messages',
  imports: [DatePipe],
  template: `
    <h1 class="text-2xl font-bold mb-4">Messages</h1>
    @for (m of messages(); track m._id) {
    <div class="bg-white border border-gray-200 rounded-xl p-4 mb-3" [class.border-indigo-400]="!m.isRead">
      <p class="font-semibold">{{ m.name }} - {{ m.email }} @if (!m.isRead) { <span class="text-xs text-indigo-600">New</span> }</p>
      <p class="text-sm text-gray-600 my-2">{{ m.message }}</p>
      <p class="text-xs text-gray-400">{{ m.createdAt | date:'medium' }} | {{ m.status }}</p>
      <div class="flex gap-4 mt-2 text-sm">
        <button (click)="update(m._id, { isRead: true })" class="text-indigo-600">Mark read</button>
        <button (click)="update(m._id, { status: 'resolved', isRead: true })" class="text-green-600">Resolve</button>
        <button (click)="update(m._id, { status: 'rejected', isRead: true })" class="text-orange-600">Reject</button>
        <button (click)="remove(m._id)" class="text-red-600">Delete</button>
      </div>
    </div>
    } @empty { <p class="text-gray-500">No messages yet.</p> }`,
})
export class Messages {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/messages`;
  messages = signal<any[]>([]);
  ngOnInit() { this.load(); }
  load() { this.http.get<any>(this.url).subscribe(res => this.messages.set(res.data.messages)); }
  update(id: string, data: object) { this.http.patch(`${this.url}/${id}`, data).subscribe(() => this.load()); }
  remove(id: string) { this.http.delete(`${this.url}/${id}`).subscribe(() => this.load()); }
}
