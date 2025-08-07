import { Component, ViewChild } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive  } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatSidenavModule} from '@angular/material/sidenav';
import {MatListModule} from '@angular/material/list';
import { MatDrawer } from '@angular/material/sidenav';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule, MatSidenavModule, MatListModule] ,
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'D12_ang19';
  showFiller = false;
  @ViewChild('drawer') mydrawer!: MatDrawer;

  ngAfterViewInit() {
    // 確保在視圖初始化後可以訪問到 drawer
    console.log('Drawer:', this.mydrawer);
  }
  closeDrawer() {
    if (this.mydrawer) {
      this.mydrawer.close();
    }
  }
}
