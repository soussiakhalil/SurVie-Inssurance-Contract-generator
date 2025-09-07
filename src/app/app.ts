import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SimpleHeader } from './shared/simple-header/simple-header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SimpleHeader],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected title = 'surevie';
}
