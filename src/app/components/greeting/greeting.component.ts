import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-greeting',
  imports: [],
  templateUrl: './greeting.component.html',
  styleUrl: './greeting.component.scss'
})
export class GreetingComponent {
  userName = input<string>('Guest'); 
  age = input<number>(0);

  userNameChange = output<string>();



}
