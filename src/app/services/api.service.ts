import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../config';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  async getSites() {
    const res: any = await firstValueFrom(this.http.get(API_URL + '/api/sites'));
    return Array.isArray(res) ? res : res.data || res.sites || [];
  }

  // action is "start" or "stop"
  runSimulation(action: string) {
    return firstValueFrom(this.http.get(API_URL + '/api/sim/' + action));
  }

  // name is footfall, dwell, occupancy, demographics or entry-exit
  // from and to are times in milliseconds
  async getAnalytics(name: string, siteId: string, from: number, to: number, extra: any = {}) {
    const url = API_URL + '/api/analytics/' + name;
    const body = { siteId: siteId, fromUtc: from, toUtc: to, ...extra };

    try {
      const res = await firstValueFrom(this.http.post(url, body));
      console.log(name, JSON.stringify(res).slice(0, 600));
      return res;
    } catch (err: any) {
      // if the server doesn't accept the extra fields (page, limit), try once without them
      const badRequest = err.status === 400 || err.status === 422;
      if (badRequest && Object.keys(extra).length > 0) {
        return await firstValueFrom(this.http.post(url, { siteId: siteId, fromUtc: from, toUtc: to }));
      }
      throw err;
    }
  }
}