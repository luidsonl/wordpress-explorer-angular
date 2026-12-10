import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { WordpressApiService } from '@core/services/wordpress-api.service';
import { WordPressPost } from '@core/models/post.model';

@Component({
  selector: 'app-posts-page',
  standalone: false,
  templateUrl: './posts-page.html',
  styleUrl: './posts-page.scss',
})
export class PostsPage implements OnInit {
  protected readonly siteUrl = signal('');
  protected readonly posts = signal<WordPressPost[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly searched = signal(false);

  constructor(
    private wordpressApi: WordpressApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const site = this.route.snapshot.queryParamMap.get('site');

    if (site) {
      this.siteUrl.set(site);
      this.loadPosts();
    }
  }

  protected onSiteUrlChange(value: string): void {
    this.siteUrl.set(value);
  }

  protected loadPosts(): void {
    const siteUrl = this.siteUrl().trim();

    if (!siteUrl) {
      this.error.set('Informe a URL do site WordPress.');
      this.posts.set([]);
      this.searched.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.searched.set(true);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { site: siteUrl },
      replaceUrl: true,
    });

    this.wordpressApi.getPosts(siteUrl).subscribe({
      next: (posts) => {
        this.posts.set(posts);
        this.loading.set(false);
      },
      error: () => {
        this.posts.set([]);
        this.error.set(
          'Não foi possível carregar os posts. Verifique a URL e se a API do WordPress está acessível.'
        );
        this.loading.set(false);
      },
    });
  }
}
