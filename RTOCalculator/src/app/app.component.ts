import { Component } from '@angular/core';
@Component({
  selector: 'my-app',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  currentDate: Date = new Date();
  weeks: (Date | null)[][] = [];
  holidayMode: boolean = false;
  selectedTab: 'planned' | 'actual' = 'planned';
  // Separate selected dates per tab
  plannedDates: Date[] = [];
  actualDates: Date[] = [];
  // Shared holidays
  customHolidays: Date[] = [];
  selectionPercentage: number | null = null;
  ngOnInit(): void {
    this.generateCalendar();
    this.updatePercentage();
  }
  switchTab(tab: 'planned' | 'actual'): void {
    this.selectedTab = tab;
    this.updatePercentage();
  }
  generateCalendar(): void {
    const start = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
    const end = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
    const dates: (Date | null)[] = [];
    for (let i = 0; i < start.getDay(); i++) dates.push(null);
    for (let i = 1; i <= end.getDate(); i++) {
      dates.push(new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), i));
    }
    this.weeks = [];
    for (let i = 0; i < dates.length; i += 7) {
      this.weeks.push(dates.slice(i, i + 7));
    }
  }
  prevMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    this.generateCalendar();
    this.updatePercentage();
  }
  nextMonth(): void {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
    this.generateCalendar();
    this.updatePercentage();
  }
  isWeekend(date: Date | null): boolean {
    if (!date) return false;
    const day = date.getDay();
    return day === 0 || day === 6;
  }
  isCustomHoliday(date: Date | null): boolean {
    if (!date) return false;
    return this.customHolidays.some(d =>
      d.getFullYear() === date.getFullYear() &&
      d.getMonth() === date.getMonth() &&
      d.getDate() === date.getDate()
    );
  }
  isHoliday(date: Date | null): boolean {
    if (!date) return false;
    return this.isWeekend(date) || this.isCustomHoliday(date);
  }
  isSelected(date: Date | null): boolean {
    if (!date) return false;
    const list = this.selectedTab === 'planned' ? this.plannedDates : this.actualDates;
    return list.some(d =>
      d.getFullYear() === date.getFullYear() &&
      d.getMonth() === date.getMonth() &&
      d.getDate() === date.getDate()
    );
  }
  toggleHolidayMode(): void {
    this.holidayMode = !this.holidayMode;
  }
  onDateClick(date: Date | null, event: MouseEvent): void {
    if (!date) return;
    if (this.holidayMode) {
      if (this.isWeekend(date)) return;
      const idx = this.customHolidays.findIndex(d =>
        d.getFullYear() === date.getFullYear() &&
        d.getMonth() === date.getMonth() &&
        d.getDate() === date.getDate()
      );
      if (idx >= 0) this.customHolidays.splice(idx, 1);
      else this.customHolidays.push(date);
      this.updatePercentage();
      return;
    }
    if (this.isHoliday(date)) return;
    const list = this.selectedTab === 'planned' ? this.plannedDates : this.actualDates;
    const idx = list.findIndex(d =>
      d.getFullYear() === date.getFullYear() &&
      d.getMonth() === date.getMonth() &&
      d.getDate() === date.getDate()
    );
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(date);
    }
    this.updatePercentage();
  }
  updatePercentage(): void {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const totalDays = new Date(year, month + 1, 0).getDate();
    let totalSelectableDays = 0;
    for (let d = 1; d <= totalDays; d++) {
      const dt = new Date(year, month, d);
      if (!this.isHoliday(dt)) totalSelectableDays++;
    }
    const list = this.selectedTab === 'planned' ? this.plannedDates : this.actualDates;
    const selectedCount = list.filter(d =>
      d.getFullYear() === year &&
      d.getMonth() === month &&
      !this.isHoliday(d)
    ).length;
    this.selectionPercentage = totalSelectableDays
      ? Math.round((selectedCount / totalSelectableDays) * 10000) / 100
      : 0;
  }
  onSubmit(): void {
    const percent = this.selectionPercentage ?? 0;
    alert(`You selected ${percent}% of working days for ${this.selectedTab} tab.`);
  }
}