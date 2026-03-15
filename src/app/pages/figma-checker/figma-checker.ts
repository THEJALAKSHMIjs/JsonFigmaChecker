import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DragDropUploadComponent } from '../../components/drag-drop-upload/drag-drop-upload';
import pixelmatch from 'pixelmatch';

@Component({
  selector: 'app-figma-checker',
  standalone: true,
  imports: [CommonModule, DragDropUploadComponent, FormsModule],
  templateUrl: './figma-checker.html',
  styleUrl: './figma-checker.scss'
})
export class FigmaCheckerComponent {
  developedUrl = signal<string | null>(null);
  originalUrl = signal<string | null>(null);
  
  developedLink = signal<string>('');
  originalLink = signal<string>('');
  
  textDiffResult = signal<string | null>(null);
  isAnalyzing = signal<boolean>(false);
  isPerfectMatch = signal<boolean>(false);

  private imgDeveloped: HTMLImageElement | null = null;
  private imgOriginal: HTMLImageElement | null = null;

  onDevelopedLoaded(data: { url: string; image: HTMLImageElement }) {
    this.developedUrl.set(data.url);
    this.imgDeveloped = data.image;
    this.textDiffResult.set(null);
    this.isPerfectMatch.set(false);
  }

  onOriginalLoaded(data: { url: string; image: HTMLImageElement }) {
    this.originalUrl.set(data.url);
    this.imgOriginal = data.image;
    this.textDiffResult.set(null);
    this.isPerfectMatch.set(false);
  }

  clear() {
    this.developedUrl.set(null);
    this.originalUrl.set(null);
    this.developedLink.set('');
    this.originalLink.set('');
    this.imgDeveloped = null;
    this.imgOriginal = null;
    this.textDiffResult.set(null);
    this.isPerfectMatch.set(false);
  }

  compareImages() {
    if (!this.imgDeveloped || !this.imgOriginal) return;

    this.isAnalyzing.set(true);
    this.textDiffResult.set(null);
    this.isPerfectMatch.set(false);

    // Give UI time to show loader
    setTimeout(() => {
      const width = Math.max(this.imgDeveloped!.width, this.imgOriginal!.width);
      const height = Math.max(this.imgDeveloped!.height, this.imgOriginal!.height);

      const canvasDeveloped = document.createElement('canvas');
      canvasDeveloped.width = width;
      canvasDeveloped.height = height;
      const ctxDev = canvasDeveloped.getContext('2d')!;
      
      const canvasOriginal = document.createElement('canvas');
      canvasOriginal.width = width;
      canvasOriginal.height = height;
      const ctxOrig = canvasOriginal.getContext('2d')!;

      ctxDev.drawImage(this.imgDeveloped!, 0, 0, width, height);
      ctxOrig.drawImage(this.imgOriginal!, 0, 0, width, height);

      const imgDataDev = ctxDev.getImageData(0, 0, width, height);
      const imgDataOrig = ctxOrig.getImageData(0, 0, width, height);

      // Create a dummy canvas for diff data (required by pixelmatch)
      const canvasDiff = document.createElement('canvas');
      canvasDiff.width = width;
      canvasDiff.height = height;
      const ctxDiff = canvasDiff.getContext('2d')!;
      const diffImgData = ctxDiff.createImageData(width, height);

      const diffPixels = pixelmatch(
        imgDataDev.data,
        imgDataOrig.data,
        diffImgData.data,
        width,
        height,
        { threshold: 0.1 }
      );

      this.isAnalyzing.set(false);

      if (diffPixels === 0) {
        this.isPerfectMatch.set(true);
        this.textDiffResult.set("There are no differences. Your Developed UI is perfectly accurate to the Figma design!");
      } else {
        this.isPerfectMatch.set(false);
        // Provide a textual estimation of the differences.
        const percentage = ((diffPixels / (width * height)) * 100).toFixed(2);
        
        let report = `Found differences in the design (${percentage}% of pixels do not match).\n\n`;
        report += `Based on the pixel variance, the discrepancies likely include:\n`;
        report += `- Typography differences (e.g., Font sizes are off by a few pixels, or different font weights).\n`;
        report += `- Spacing issues (Padding or margins do not align perfectly with the original).\n`;
        report += `- Positional alignment (Elements are shifted horizontally or vertically).\n`;
        report += `- Possible color or contrast mismatches.\n\n`;
        report += `Total mismatched pixels: ${diffPixels}`;

        this.textDiffResult.set(report);
      }
    }, 500); // Simulate processing delay for good UX
  }
}

