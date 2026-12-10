import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { WordpressApiService } from '@core/services/wordpress-api.service';
import { WordPressPost } from '@core/models/post.model';

@Component({
  selector: 'app-post-detail-page',
  standalone: false,
  templateUrl: './post-detail-page.html',
  styleUrl: './post-detail-page.scss',
})
export class PostDetailPage implements OnInit {
  protected readonly post = signal<WordPressPost | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly siteUrl = signal('');

  constructor(
    private route: ActivatedRoute,
    private wordpressApi: WordpressApiService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      const siteUrl = this.route.snapshot.queryParamMap.get('site') ?? '';
      this.siteUrl.set(siteUrl);

      if (!siteUrl || !id) {
        this.error.set('Post not found. Go back and select a post.');
        return;
      }

      this.loadPost(siteUrl, id);
    });
  }

  private loadPost(siteUrl: string, id: number): void {
    this.loading.set(true);
    this.error.set('');

    this.wordpressApi.getPost(siteUrl, id).subscribe({
      next: (post) => {
        this.post.set(post);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load the post.');
        this.loading.set(false);
      },
    });
  }
}
