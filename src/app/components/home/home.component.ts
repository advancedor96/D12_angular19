import { Component, OnInit,inject, signal } from '@angular/core';
import { GreetingComponent } from '../greeting/greeting.component';
import { HttpClient } from '@angular/common/http';
import { environment } from '@src/environments/environment'; 
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import {MatChipsModule} from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { DeleteDialogComponent } from '../delete-dialog/delete-dialog.component';
import { EditDialogComponent } from '../edit-dialog/edit-dialog.component';
interface Note{
  id: number;
  content: string;
  createdAt: string;
}



@Component({
  selector: 'app-home',
  imports: [MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatChipsModule ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})

export class HomeComponent implements OnInit {
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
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
    if (!noteContent) {
      this.snackBar.open('請輸入筆記內容！', '關閉', {
        duration: 3000,  // 3秒後自動關閉
        horizontalPosition: 'center',
        verticalPosition: 'top'
      });
      return;
    }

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
    const dialogRef = this.dialog.open(DeleteDialogComponent);
    
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.http.delete(`${this.apiUrl}/api/notes/${noteId}`, { 
          observe: 'response'
        }).subscribe({
          next: () => {
            this.loadNotes();
            this.snackBar.open('刪除成功！', '關閉', { duration: 2000 });
          },
          error: (error) => {
            console.error('錯誤詳情:', error);
            this.snackBar.open('刪除失敗，請重試！', '關閉', { duration: 2000 });
          }
        });
      }
    });
   
  }
  editNote(note: Note) {
    const dialogRef = this.dialog.open(EditDialogComponent, {
      width: '500px',
      data: { content: note.content }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateNote(note.id, result);
      }
    });
  }
  updateNote(id: number, content: string) {
    this.http.put<Note>(`${this.apiUrl}/api/notes/${id}`, { 
      content 
    }).subscribe({
      next: () => {
        this.loadNotes();
        this.snackBar.open('更新成功！', '關閉', { duration: 2000 });
      },
      error: (error) => {
        console.error('更新失敗:', error);
        this.snackBar.open('更新失敗，請重試！', '關閉', { duration: 2000 });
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
