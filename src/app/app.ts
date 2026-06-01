import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConstructionViewer } from './construction-viewer/construction-viewer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ConstructionViewer],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('construction-viewer');
}
