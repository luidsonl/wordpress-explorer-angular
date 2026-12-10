import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { WordPressPost } from '@core/models/post.model';

export interface PostsResponse {
  posts: WordPressPost[];
  total: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root',
})
export class WordpressApiService {
  constructor(private http: HttpClient) {}

  getPosts(siteUrl: string, page: number = 1, perPage: number = 20): Observable<PostsResponse> {
    const normalizedUrl = this.normalizeSiteUrl(siteUrl);
    const url = `${normalizedUrl}/wp-json/wp/v2/posts`;
    const params = new HttpParams()
      .set('per_page', String(perPage))
      .set('page', String(page))
      .set('_embed', '1');

    return this.http.get<WordPressPost[]>(url, { params, observe: 'response' }).pipe(
      map((response) => {
        const posts = response.body ?? [];
        const total = Number(response.headers.get('X-WP-Total') ?? 0);
        const totalPagesHeader = Number(response.headers.get('X-WP-TotalPages') ?? 0);
        const totalPages =
          totalPagesHeader ||
          (total > 0 && posts.length > 0
            ? Math.ceil(total / posts.length)
            : posts.length === perPage
              ? page + 1
              : page);

        return { posts, total, totalPages };
      })
    );
  }

  getPost(siteUrl: string, id: number): Observable<WordPressPost> {
    const normalizedUrl = this.normalizeSiteUrl(siteUrl);
    const url = `${normalizedUrl}/wp-json/wp/v2/posts/${id}`;
    const params = new HttpParams().set('_embed', '1');

    return this.http.get<WordPressPost>(url, { params });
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
