import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from './task.service';
import { TaskUser } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class UserService {
    private readonly http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}/users`;

    getAssignableUsers(): Observable<ApiResponse<TaskUser[]>> {
        return this.http.get<ApiResponse<TaskUser[]>>(`${this.base}/assignable`);
    }

    getAllUsers(): Observable<ApiResponse<TaskUser[]>> {
        return this.http.get<ApiResponse<TaskUser[]>>(this.base);
    }
}
