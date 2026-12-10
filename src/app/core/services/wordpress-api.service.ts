import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WordPressPost } from '@core/models/post.model';

@Injectable({
  providedIn: 'root',
})
export class WordpressApiService {
  constructor(private http: HttpClient) {}

  getPosts(siteUrl: string): Observable<WordPressPost[]> {
    const normalizedUrl = this.normalizeSiteUrl(siteUrl);
    const url = `${normalizedUrl}/wp-json/wp/v2/posts`;
    const params = new HttpParams().set('per_page', '10');

    return this.http.get<WordPressPost[]>(url, { params });
  }

  getPost(siteUrl: string, id: number): Observable<WordPressPost> {
    const normalizedUrl = this.normalizeSiteUrl(siteUrl);
    const url = `${normalizedUrl}/wp-json/wp/v2/posts/${id}`;

    return this.http.get<WordPressPost>(url);
  }

  private normalizeSiteUrl(siteUrl: string): string {
    const trimmed = siteUrl.trim();

    if (!trimmed) {
      return '';
    }

    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

    try {
      const url = new URL(withProtocol);
      return url.origin;
    } catch {
      return withProtocol.replace(/\/+$/, '');
    }
  }
}
