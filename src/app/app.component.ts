import { Component, VERSION, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrentWeather, DailyForecast, GeoResult } from './models';
import { WeatherService, describeWeather } from './weather.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private weather = inject(WeatherService);

  // two-way bound search box (plain field — ngModel)
  cityInput = 'London';
  angularVersion = VERSION.major;

  // --- reactive result state via signals ---
  location = signal<GeoResult | null>(null);
  current = signal<CurrentWeather | null>(null);
  daily = signal<DailyForecast[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  describe = describeWeather;

  constructor() {
    this.search(); // load a default city on startup
  }

  search(): void {
    const name = this.cityInput.trim();
    if (!name) {
      this.error.set('Please enter a city name.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.weather.geocode(name).subscribe({
      next: (geo) => {
        if (!geo) {
          this.loading.set(false);
          this.error.set(`Could not find "${name}".`);
          return;
        }
        this.location.set(geo);
        this.loadWeather(geo.latitude, geo.longitude);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Failed to reach the weather service.');
      },
    });
  }

  private loadWeather(lat: number, lon: number): void {
    this.weather.current(lat, lon).subscribe({
      next: (c) => this.current.set(c),
      error: () => this.error.set('Failed to load current weather.'),
    });

    this.weather.forecast(lat, lon).subscribe({
      next: (d) => {
        this.daily.set(d);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load the forecast.');
        this.loading.set(false);
      },
    });
  }

  weekday(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
  }
}
