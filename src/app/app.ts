import {Component, ChangeDetectorRef} from '@angular/core';
import {RouterOutlet} from '@angular/router';

import {
  Gridster,
  GridsterConfig,
  GridsterItem,
  GridsterItemConfig,
  CompactType,
} from 'angular-gridster2';
import {NgForOf} from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Gridster, GridsterItem, NgForOf],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  constructor(private cdr: ChangeDetectorRef) {}

  options: GridsterConfig = {
    draggable: { enabled: true },
    resizable: { enabled: true },
    pushItems: true,
    pushResizeItems: true,
    minCols: 6,
    minRows: 6,
    maxCols: 12,
    displayGrid: 'onDrag&Resize',
    disableWarnings: true,
    gridType: 'fit', // Changed from 'fixed' to 'fit' - fills available width
    margin: 10,
  };

  widgets: GridsterItemConfig[] = [
    { cols: 2, rows: 2, y: 0, x: 0 },
    { cols: 2, rows: 2, y: 0, x: 2 },
    { cols: 1, rows: 1, y: 2, x: 0 },
  ];

  addWidget() {
    this.widgets.push({ cols: 1, rows: 1, x: 0, y: 0 });
    this.repackWidgets();
  }

  repackWidgets() {
    const maxCols = this.options.maxCols || this.options.minCols || 6;
    const maxRows = 100;

    const sorted = [...this.widgets].sort((a, b) => {
      const areaA = a.cols * a.rows;
      const areaB = b.cols * b.rows;

      if (areaA !== areaB) {
        return areaB - areaA;
      }

      if (a.cols !== b.cols) {
        return b.cols - a.cols;
      }

      return b.rows - a.rows;
    });

    const grid: boolean[][] = [];
    for (let row = 0; row < maxRows; row++) {
      grid[row] = new Array(maxCols).fill(false);
    }

    const isSpaceAvailable = (x: number, y: number, cols: number, rows: number): boolean => {
      if (x + cols > maxCols) return false;

      for (let row = y; row < y + rows; row++) {
        if (!grid[row]) grid[row] = new Array(maxCols).fill(false);
        for (let col = x; col < x + cols; col++) {
          if (grid[row][col]) return false;
        }
      }
      return true;
    };

    const markSpaceOccupied = (x: number, y: number, cols: number, rows: number): void => {
      for (let row = y; row < y + rows; row++) {
        if (!grid[row]) grid[row] = new Array(maxCols).fill(false);
        for (let col = x; col < x + cols; col++) {
          grid[row][col] = true;
        }
      }
    };

    sorted.forEach(widget => {
      let placed = false;
      let bestX = 0;
      let bestY = 0;

      outerLoop: for (let y = 0; y < maxRows && !placed; y++) {
        for (let x = 0; x < maxCols && !placed; x++) {
          if (isSpaceAvailable(x, y, widget.cols, widget.rows)) {
            bestX = x;
            bestY = y;
            placed = true;
            break outerLoop;
          }
        }
      }

      widget.x = bestX;
      widget.y = bestY;
      markSpaceOccupied(bestX, bestY, widget.cols, widget.rows);
    });

    this.widgets = sorted.map(w => ({...w}));

    this.cdr.detectChanges();
  }

  removeWidget(index: number) {
    this.widgets.splice(index, 1);
    this.widgets = [...this.widgets];
    this.cdr.detectChanges();
  }
}
