import { Component, Input, OnChanges } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { getArray, getError, niceName } from '../../helpers';

@Component({
  selector: 'app-sessions-table',
  templateUrl: './sessions-table.component.html',
  styleUrl: './sessions-table.component.css',
})
export class SessionsTableComponent implements OnChanges {
  @Input() siteId = '';
  @Input() from = 0;
  @Input() to = 0;

  rows: any[] = [];
  columns: string[] = [];
  page = 1;
  pageSize = 10;
  loading = false;
  errorMessage = '';

  constructor(private api: ApiService) {}

  // site or time range changed, so start again from page 1
  ngOnChanges() {
    this.page = 1;
    this.loadSessions();
  }

  async loadSessions() {
    if (!this.siteId || !this.from) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    try {
      const data = await this.api.getAnalytics('entry-exit', this.siteId, this.from, this.to, {
        page: this.page,
        limit: this.pageSize,
      });
      this.rows = getArray(data);

      // use the simple fields of the first row as table columns (max 6)
      this.columns = [];
      if (this.rows.length > 0) {
        const first = this.rows[0];
        this.columns = Object.keys(first)
          .filter((key) => typeof first[key] !== 'object')
          .slice(0, 6);
      }
    } catch (err) {
      this.errorMessage = getError(err);
    }

    this.loading = false;
  }

  nextPage() {
    this.page++;
    this.loadSessions();
  }

  previousPage() {
    this.page--;
    this.loadSessions();
  }

  headerName(key: string) {
    return niceName(key);
  }

  // shows dates in a readable way, other values stay as they are
  showValue(key: string, value: any) {
    if (value === null || value === undefined) {
      return '-';
    }
    const isTimestamp = typeof value === 'number' && value > 1e11 && /time|date|at|utc|entry|exit/i.test(key);
    const isIsoDate = typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value);
    if (isTimestamp || isIsoDate) {
      return new Date(value).toLocaleString();
    }
    return String(value);
  }
}
