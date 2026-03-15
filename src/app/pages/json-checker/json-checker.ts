import { Component, signal, computed, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as Diff from 'diff';

interface DiffLine {
  value: string;
  added?: boolean;
  removed?: boolean;
}

@Component({
  selector: 'app-json-checker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './json-checker.html',
  styleUrl: './json-checker.scss',
  encapsulation: ViewEncapsulation.None
})
export class JsonCheckerComponent {
  leftJson = signal<string>('');
  rightJson = signal<string>('');
  
  errorLeft = signal<string | null>(null);
  errorRight = signal<string | null>(null);

  isSuccess = signal<boolean>(false);
  
  diffResult = signal<any[] | null>(null);
  
  compare() {
    const leftRaw = this.leftJson();
    const rightRaw = this.rightJson();
    
    this.errorLeft.set(null);
    this.errorRight.set(null);
    this.isSuccess.set(false);

    if (!leftRaw && !rightRaw) {
      this.diffResult.set(null);
      return;
    }

    let leftParsed, rightParsed;
    
    // Parse Left
    try {
      if (leftRaw) leftParsed = JSON.parse(leftRaw);
    } catch (e: any) {
      this.errorLeft.set('Invalid JSON on the left: ' + e.message);
    }

    // Parse Right
    try {
      if (rightRaw) rightParsed = JSON.parse(rightRaw);
    } catch (e: any) {
      this.errorRight.set('Invalid JSON on the right: ' + e.message);
    }
    
    if (this.errorLeft() || this.errorRight()) {
       this.diffResult.set(null); // Don't diff if there are syntax errors
       return;
    }
    
    if (!leftParsed || !rightParsed) {
      this.diffResult.set(null);
      return;
    }

    // Both are valid JSON, format them uniformly for diffing
    const leftFormatted = JSON.stringify(leftParsed, null, 2);
    const rightFormatted = JSON.stringify(rightParsed, null, 2);
    
    if (leftFormatted === rightFormatted) {
      this.isSuccess.set(true);
      this.diffResult.set([]);
      return;
    }
    
    // Compute Diff
    const differences = Diff.diffLines(leftFormatted, rightFormatted);
    this.diffResult.set(differences);
  }

  formatInput() {
    // Optionally auto-format valid JSON when user focuses out
    try {
      if (this.leftJson()) {
        const parsed = JSON.parse(this.leftJson());
        this.leftJson.set(JSON.stringify(parsed, null, 2));
      }
    } catch (e) { /* Ignore formatting error */ }
    
    try {
      if (this.rightJson()) {
        const parsed = JSON.parse(this.rightJson());
        this.rightJson.set(JSON.stringify(parsed, null, 2));
      }
    } catch (e) { /* Ignore formatting error */ }
  }

  clear() {
    this.leftJson.set('');
    this.rightJson.set('');
    this.errorLeft.set(null);
    this.errorRight.set(null);
    this.isSuccess.set(false);
    this.diffResult.set(null);
  }
}
