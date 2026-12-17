import { Injectable } from '@angular/core';
import { io } from 'socket.io-client';
import { API_URL } from '../config';
import { getNumber } from '../helpers';

@Injectable({ providedIn: 'root' })
export class SocketService {
  connected = false;
  events: any[] = [];
  liveCount: number | null = null;
  private socket: any;

  connect() {
    if (this.socket) {
      return;
    }
    const token = localStorage.getItem('token') || '';
    this.socket = io(API_URL, { auth: { token: token }, query: { token: token } });

    this.socket.on('connect', () => {
      this.connected = true;
    });

    this.socket.on('disconnect', () => {
      this.connected = false;
    });

    this.socket.on('connect_error', (err: any) => {
      console.log('socket error:', err.message);
    });

    // we don't know the event names yet, so listen to all of them
    this.socket.onAny((name: string, data: any) => {
      console.log('socket event:', name, JSON.stringify(data));

      // if the event has an occupancy number, show it in the "live" card
      if (!name.toLowerCase().includes('alert')) {
        const count = getNumber(data, ['occupancy', 'currentOccupancy', 'liveCount', 'count']);
        if (count !== null) {
          this.liveCount = count;
        }
      }

      this.events.unshift({ name: name, data: data, time: new Date().toLocaleTimeString() });
      if (this.events.length > 30) {
        this.events.pop();
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.connected = false;
  }
}