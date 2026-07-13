import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SnipLink {
  code: string;
  url: string;
  shortUrl: string;
  hits: number;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class SnipApiService {
  private readonly baseApiUrl = 'http://localhost:3000/api';

  constructor(private readonly http: HttpClient) {}

  createLink(url: string): Observable<SnipLink> {
    return this.http.post<SnipLink>(`${this.baseApiUrl}/links`, { url });
  }

  listLinks(): Observable<SnipLink[]> {
    return this.http.get<SnipLink[]>(`${this.baseApiUrl}/links`);
  }
}
