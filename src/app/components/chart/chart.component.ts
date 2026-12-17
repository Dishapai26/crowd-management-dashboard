import { Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

// one chart component used for both the line chart and the bar chart
@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
})
export class ChartComponent implements OnChanges, OnDestroy {
  @Input() type = 'line'; // 'line' or 'bar'
  @Input() labels: string[] = [];
  @Input() datasets: any[] = []; // [{ label, data, color }]

  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef;
  chart: any = null;

  // runs every time the parent sends new data
  ngOnChanges() {
    this.drawChart();
  }

  drawChart() {
    if (this.chart) {
      this.chart.destroy();
    }

    const chartDatasets = this.datasets.map((d) => {
      return {
        label: d.label,
        data: d.data,
        borderColor: d.color,
        backgroundColor: this.type === 'bar' ? d.color : d.color + '22',
        fill: this.type === 'line',
        tension: 0.3,
        pointRadius: 0,
      };
    });

    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: this.type as any,
      data: { labels: this.labels, datasets: chartDatasets },
      options: { responsive: true, maintainAspectRatio: false, animation: false },
    });
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }
}
