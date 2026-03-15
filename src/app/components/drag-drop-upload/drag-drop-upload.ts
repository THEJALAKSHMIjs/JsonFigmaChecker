import { Component, EventEmitter, Output, input } from '@angular/core';

@Component({
  selector: 'app-drag-drop-upload',
  standalone: true,
  template: `
    <div 
      class="upload-zone" 
      [class.dragover]="isDragover"
      [class.has-file]="!!previewUrl()"
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
      (click)="fileInput.click()">
      
      <input 
        type="file" 
        #fileInput 
        hidden 
        accept="image/png, image/jpeg, image/webp" 
        (change)="onFileSelected($event)">
      
      @if (previewUrl()) {
        <img [src]="previewUrl()" class="preview-image" alt="Upload preview">
        <div class="overlay">
          <span>Click or drag to replace</span>
        </div>
      } @else {
        <div class="upload-prompt">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <p class="title">Drag & drop your image here</p>
          <p class="subtitle">Supports PNG, JPG, WEBP</p>
        </div>
      }
    </div>
  `,
  styles: [`
    .upload-zone {
      position: relative;
      width: 100%;
      height: 250px;
      border: 2px dashed var(--color-border);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      cursor: pointer;
      overflow: hidden;
      background: rgba(0, 0, 0, 0.1);

      &:hover, &.dragover {
        border-color: var(--accent-color);
        background: rgba(59, 130, 246, 0.05);
      }

      &.has-file {
        border-style: solid;
        border-color: transparent;
        background: black;
      }
    }

    .upload-prompt {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-secondary);

      svg {
        margin-bottom: 0.5rem;
        color: var(--accent-color);
      }

      .title {
        font-weight: 500;
        color: var(--text-primary);
        font-size: 1rem;
      }

      .subtitle {
        font-size: 0.85rem;
      }
    }

    .preview-image {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s;
      color: white;
      font-weight: 500;
      backdrop-filter: blur(4px);

      .upload-zone:hover & {
        opacity: 1;
      }
    }
  `]
})
export class DragDropUploadComponent {
  previewUrl = input<string | null>(null);
  @Output() fileLoaded = new EventEmitter<{ url: string, image: HTMLImageElement }>();

  isDragover = false;

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragover = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragover = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragover = false;
    
    if (event.dataTransfer?.files.length) {
      this.handleFile(event.dataTransfer.files[0]);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.handleFile(input.files[0]);
    }
  }

  private handleFile(file: File) {
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        this.fileLoaded.emit({ url: result, image: img });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  }
}
