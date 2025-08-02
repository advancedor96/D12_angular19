import { Component, OnInit,inject, signal } from '@angular/core';
import { GreetingComponent } from '../greeting/greeting.component';
import { HttpClient } from '@angular/common/http';
import { environment } from '@src/environments/environment'; 
interface Note{
  id: number;
  content: string;
  createdAt: string;
}



@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})

export class HomeComponent implements OnInit {
  apiUrl = environment.apiUrl;  // 使用環境變數
  private http = inject(HttpClient);
  myName = signal('原來名稱')
  notes = signal<Note[]>([]);
  content = signal('');
  isLoading = signal(false);  // 載入狀態

  ngOnInit() {
    console.log('init');
    this.loadNotes();
  }

  addNote(){
    const noteContent = this.content().trim();

    this.isLoading.set(true);

    // POST API 請求
    this.http.post<Note>(`${this.apiUrl}/api/notes`, { 
      content: noteContent 
    }).subscribe({
      next: (newNote) => {
        console.log('新增成功:', newNote);
        
        this.loadNotes();

        // 清空輸入框
        this.content.set('');
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('新增失敗:', error);
        alert('新增筆記失敗，請重試！');
        this.isLoading.set(false);
      }
    });
  }
  deleteNote(noteId: number) {
    if (!confirm('確定要刪除這則筆記嗎？')) {
      return;
    }

    this.http.delete(`${this.apiUrl}/api/notes/${noteId}`, { 
      observe: 'response'
    }).subscribe({
      next: (response) => {
        console.log('刪除成功:', noteId);
        console.log('後端回應:', response);
        // 重新載入筆記列表
        this.loadNotes();
      },
      error: (error) => {
        console.error('錯誤詳情:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          message: error.message
        });
        alert('刪除筆記失敗，請重試！');
      }
    });
  }
  loadNotes() {
    this.http.get<Note[]>(`${this.apiUrl}/api/notes`).subscribe({
      next: (notes) => {
        console.log('Notes:', notes);
        this.notes.set(notes);
      },
      error: (error) => {
        console.error('Error fetching notes:', error);
      }
    });
  }
  
  // 🎯 新增時間格式化方法
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${month}/${day} ${hours}:${minutes}`;
  }
}
