import { Routes } from '@angular/router';
import { JsonCheckerComponent } from './pages/json-checker/json-checker';
import { FigmaCheckerComponent } from './pages/figma-checker/figma-checker';

export const routes: Routes = [
  { path: '', redirectTo: 'json-checker', pathMatch: 'full' },
  { path: 'json-checker', component: JsonCheckerComponent },
  { path: 'figma-checker', component: FigmaCheckerComponent }
];
