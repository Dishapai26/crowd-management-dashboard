import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ApiService } from '../../services/api.service';
import { SocketService } from '../../services/socket.service';
import { ChartComponent } from '../../components/chart/chart.component';
import { SessionsTableComponent } from '../../components/sessions-table/sessions-table.component';
import { LABEL_KEYS, getArray, getError, getNumber, getRange, makeLabel, niceName } from '../../helpers';

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule, ChartComponent, SessionsTableComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit, OnDestroy {
  sites: any[] = [];
  siteId = '';
  rangeKey = '24h';
  from = 0;
  to = 0;
  loading = false;
  simMessage = '';

  ranges = [
    { key: 'today', label: 'Today' },
    { key: '24h', label: 'Last 24 hours' },
    { key: '7d', label: 'Last 7 days' },
  ];

  // card values (and an error message for each one)
  footfall: number | null = null;
  footfallError = '';
  dwell: number | null = null;
  dwellError = '';

  // occupancy line chart
  occupancyLabels: string[] = [];
  occupancyDatasets: any[] = [];
  occupancyError = '';

  // demographics bar chart
  demoLabels: string[] = [];
  demoDatasets: any[] = [];
  demoError = '';

  constructor(
    private auth: AuthService,
    private api: ApiService,
    public socketService: SocketService
  ) {}

  async ngOnInit() {
    this.socketService.connect();

    try {
      this.sites = await this.api.getSites();
      if (this.sites.length > 0) {
        this.siteId = this.getSiteId(this.sites[0]);
        this.loadData();
      }
    } catch (err) {
      console.log(err);
    }
  }

  ngOnDestroy() {
    this.socketService.disconnect();
  }

  getSiteId(site: any) {
    return site.id || site._id || site.siteId;
  }

  // the live number from the socket, or the last point of the chart
  get liveOccupancy() {
    if (this.socketService.liveCount !== null) {
      return this.socketService.liveCount;
    }
    if (this.occupancyDatasets.length > 0) {
      const values = this.occupancyDatasets[0].data;
      return values[values.length - 1];
    }
    return null;
  }

  async loadData() {
    if (!this.siteId) {
      return;
    }

    this.loading = true;
    const range = getRange(this.rangeKey);
    this.from = range.from;
    this.to = range.to;

    await Promise.all([this.loadFootfall(), this.loadDwell(), this.loadOccupancy(), this.loadDemographics()]);

    this.loading = false;
  }

  async loadFootfall() {
    this.footfallError = '';
    try {
      const data = await this.api.getAnalytics('footfall', this.siteId, this.from, this.to);
      this.footfall = getNumber(data, ['footfall', 'count', 'total', 'totalEntries', 'entries']);
    } catch (err) {
      this.footfallError = getError(err);
    }
  }

  async loadDwell() {
    this.dwellError = '';
    try {
      const data = await this.api.getAnalytics('dwell', this.siteId, this.from, this.to);
      const minutes = getNumber(data, ['avgDwell', 'averageDwell', 'dwell', 'avgDwellMinutes', 'averageDwellMinutes', 'minutes', 'average']);
      this.dwell = minutes === null ? null : Math.round(minutes * 10) / 10;
    } catch (err) {
      this.dwellError = getError(err);
    }
  }

  async loadOccupancy() {
    this.occupancyError = '';
    try {
      const data = await this.api.getAnalytics('occupancy', this.siteId, this.from, this.to);
      const rows = getArray(data);

      this.occupancyLabels = rows.map((row, i) => makeLabel(row, i));
      const values = rows.map((row) => getNumber(row, ['occupancy', 'count', 'avgOccupancy', 'value']) || 0);
      this.occupancyDatasets = [{ label: 'Occupancy', data: values, color: '#2563eb' }];
    } catch (err) {
      this.occupancyError = getError(err);
    }
  }

  async loadDemographics() {
    this.demoError = '';
    try {
      const data = await this.api.getAnalytics('demographics', this.siteId, this.from, this.to);
      const rows = getArray(data);
      this.demoLabels = rows.map((row, i) => makeLabel(row, i));

      // every number field (like male, female) becomes one set of bars
      const keys: string[] = [];
      for (const row of rows) {
        for (const key of Object.keys(row)) {
          if (typeof row[key] === 'number' && !LABEL_KEYS.includes(key) && !keys.includes(key)) {
            keys.push(key);
          }
        }
      }

      const colors = ['#2563eb', '#ec4899', '#10b981', '#f59e0b'];
      this.demoDatasets = keys.map((key, i) => {
        return { label: niceName(key), data: rows.map((row) => row[key] || 0), color: colors[i % colors.length] };
      });
    } catch (err) {
      this.demoError = getError(err);
    }
  }

  async runSimulation(action: string) {
    this.simMessage = '...';
    try {
      await this.api.runSimulation(action);
      this.simMessage = action === 'start' ? 'Simulation started' : 'Simulation stopped';
    } catch (err) {
      this.simMessage = getError(err);
    }
  }

  // for the alerts list: turns the event data into one short line
  eventText(data: any) {
    if (typeof data === 'string') {
      return data;
    }
    if (data && typeof data === 'object') {
      const text = data.message || data.msg || data.title || data.description;
      if (text) {
        return String(text);
      }
      const json = JSON.stringify(data);
      return json.length > 120 ? json.slice(0, 120) + '...' : json;
    }
    return String(data);
  }

  isAlert(name: string) {
    return name.toLowerCase().includes('alert');
  }

  logout() {
    this.auth.logout();
  }
}
