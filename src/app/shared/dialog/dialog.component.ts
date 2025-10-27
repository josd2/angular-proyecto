import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-dialog',
  imports: [],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.css'
})
export class DialogComponent {
  texto = input<string>("Esta seguro del proceso?");
  confirm = output<boolean>();
  onYes(){
    this.confirm.emit(true);
  }
  onNo(){
    this.confirm.emit(false);
  }
}
