import { Component, Input, ElementRef, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

// Si no tienes qrcode instalado: npm install qrcode
import QRCode from 'qrcode';

@Component({
  selector: 'app-generar-qr',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="qr-container">
      <canvas #qrCanvas></canvas>
      @if (error) {
        <div class="error-message">
          {{ error }}
        </div>
      }
    </div>
  `,
  styles: [`
    .qr-container {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
    }
    .error-message {
      color: red;
      font-size: 12px;
      margin-top: 10px;
    }
  `]
})
export class GenerarQrComponent implements OnChanges {
  @ViewChild('qrCanvas', { static: true }) qrCanvas!: ElementRef<HTMLCanvasElement>;
  
  @Input() texto: string = '';
  @Input() tamano: number = 200;
  @Input() colorOscuro: string = '#000000';
  @Input() colorClaro: string = '#FFFFFF';

  error: string = '';

  ngOnChanges(changes: SimpleChanges) {
    if (changes['texto'] && this.texto) {
      this.generarQr();
    }
  }

  async generarQr() {
    if (!this.texto) {
      this.error = 'No hay texto para generar QR';
      return;
    }

    try {
      const opciones = {
        width: this.tamano,
        height: this.tamano,
        margin: 2,
        color: {
          dark: this.colorOscuro,
          light: this.colorClaro
        }
      };

      await QRCode.toCanvas(this.qrCanvas.nativeElement, this.texto, opciones);
      this.error = '';

    } catch (err) {
      this.error = 'Error al generar QR';
      console.error('Error generando QR:', err);
    }
  }

  // Método para descargar el QR
  descargarQr(nombreArchivo: string = 'codigo-qr'): void {
    try {
      const canvas = this.qrCanvas.nativeElement;
      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `${nombreArchivo}.png`;
      link.click();
    } catch (err) {
      console.error('Error descargando QR:', err);
    }
  }
}