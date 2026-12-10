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
  protected readonly currentPage = signal(1);
  protected readonly totalPages = signal(0);
  protected readonly totalPosts = signal(0);
  protected readonly suggestedSites = [
    { name: 'NASA', url: 'https://www.nasa.gov' },
    { name: 'Sony Music', url: 'https://www.sonymusic.com' },
    { name: 'Rolling Stone', url: 'https://www.rollingstone.com' },
    { name: 'PlayStation Blog', url: 'https://blog.playstation.com' },
    { name: 'TechCrunch', url: 'https://techcrunch.com' },
  ];

  constructor(
    private wordpressApi: WordpressApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const site = this.route.snapshot.queryParamMap.get('site');
    const page = Number(this.route.snapshot.queryParamMap.get('page') ?? '1');

    if (site) {
      this.siteUrl.set(site);
      this.loadPosts(Number.isFinite(page) && page > 0 ? page : 1);
    }
  }

  protected getPostImage(post: WordPressPost): string {
    return post._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? '';
  }

  protected onSiteUrlChange(value: string): void {
    this.siteUrl.set(value);
  }

  protected selectSite(url: string): void {
    this.siteUrl.set(url);
    this.loadPosts(1);
  }

  protected loadPosts(page: number = 1): void {
    const siteUrl = this.siteUrl().trim();

    if (!siteUrl) {
      this.error.set('Enter a WordPress site URL.');
      this.posts.set([]);
      this.searched.set(false);
      this.totalPages.set(0);
      this.totalPosts.set(0);
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.searched.set(true);
    this.currentPage.set(page);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { site: siteUrl, page },
      replaceUrl: true,
    });

    this.wordpressApi.getPosts(siteUrl, page).subscribe({
      next: (response) => {
        if (response.posts.length === 0 && page > 1) {
          this.currentPage.set(page - 1);
          this.totalPages.set(page - 1);
          this.loading.set(false);
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { site: siteUrl, page: page - 1 },
            replaceUrl: true,
          });
          return;
        }

        this.posts.set(response.posts);
        this.totalPages.set(response.totalPages);
        this.totalPosts.set(response.total);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);

        if (page > 1) {
          this.currentPage.set(page - 1);
          this.totalPages.set(page - 1);
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { site: siteUrl, page: page - 1 },
            replaceUrl: true,
          });
          return;
        }

        this.posts.set([]);
        this.totalPages.set(0);
        this.totalPosts.set(0);
        this.error.set(
          'Could not load posts. Check the URL and make sure the WordPress API is accessible.'
        );
      },
    });
  }

  protected previousPage(): void {
    if (this.currentPage() > 1) {
      this.loadPosts(this.currentPage() - 1);
      this.scrollToTop();
    }
  }

  protected nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.loadPosts(this.currentPage() + 1);
      this.scrollToTop();
    }
  }

  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
