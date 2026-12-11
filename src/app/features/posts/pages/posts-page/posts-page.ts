import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { WordpressApiService } from '@core/services/wordpress-api.service';
import { WordPressPost } from '@core/models/post.model';
import { WordPressTerm } from '@core/models/taxonomy.model';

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
  protected readonly categories = signal<WordPressTerm[]>([]);
  protected readonly tags = signal<WordPressTerm[]>([]);
  protected readonly selectedCategoryIds = signal<number[]>([]);
  protected readonly selectedTagIds = signal<number[]>([]);
  protected readonly loadingFilters = signal(false);
  protected readonly filtersError = signal('');
  private filtersLoadedFor = '';
  protected readonly suggestedSites = [
    { name: 'NASA', url: 'https://www.nasa.gov' },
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
    const categories = this.parseIdList(this.route.snapshot.queryParamMap.get('categories'));
    const tags = this.parseIdList(this.route.snapshot.queryParamMap.get('tags'));

    if (site) {
      this.siteUrl.set(site);
      this.selectedCategoryIds.set(categories);
      this.selectedTagIds.set(tags);
      this.filtersLoadedFor = site.trim();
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
    this.selectedCategoryIds.set([]);
    this.selectedTagIds.set([]);
    this.categories.set([]);
    this.tags.set([]);
    this.filtersLoadedFor = '';
    this.loadPosts(1);
  }

  protected toggleCategory(id: number): void {
    this.selectedCategoryIds.update((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]
    );
    this.loadPosts(1);
  }

  protected toggleTag(id: number): void {
    this.selectedTagIds.update((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]
    );
    this.loadPosts(1);
  }

  protected clearFilters(): void {
    if (this.selectedCategoryIds().length === 0 && this.selectedTagIds().length === 0) {
      return;
    }
    this.selectedCategoryIds.set([]);
    this.selectedTagIds.set([]);
    this.loadPosts(1);
  }

  protected isCategorySelected(id: number): boolean {
    return this.selectedCategoryIds().includes(id);
  }

  protected isTagSelected(id: number): boolean {
    return this.selectedTagIds().includes(id);
  }

  private parseIdList(value: string | null): number[] {
    if (!value) {
      return [];
    }

    return value
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((part) => Number.isFinite(part) && part > 0);
  }

  private loadFilters(siteUrl: string): void {
    this.loadingFilters.set(true);
    this.filtersError.set('');

    forkJoin({
      categories: this.wordpressApi.getCategories(siteUrl),
      tags: this.wordpressApi.getTags(siteUrl),
    }).subscribe({
      next: ({ categories, tags }) => {
        this.categories.set(categories.filter((category) => category.count > 0));
        this.tags.set(tags.filter((tag) => tag.count > 0));
        this.loadingFilters.set(false);
      },
      error: () => {
        this.categories.set([]);
        this.tags.set([]);
        this.filtersError.set('Could not load categories or tags.');
        this.loadingFilters.set(false);
      },
    });
  }

  protected loadPosts(page: number = 1): void {
    const siteUrl = this.siteUrl().trim();

    if (!siteUrl) {
      this.error.set('Enter a WordPress site URL.');
      this.posts.set([]);
      this.searched.set(false);
      this.totalPages.set(0);
      this.totalPosts.set(0);
      this.categories.set([]);
      this.tags.set([]);
      this.selectedCategoryIds.set([]);
      this.selectedTagIds.set([]);
      this.filtersLoadedFor = '';
      return;
    }

    if (this.filtersLoadedFor !== siteUrl) {
      this.selectedCategoryIds.set([]);
      this.selectedTagIds.set([]);
      this.categories.set([]);
      this.tags.set([]);
      this.filtersLoadedFor = siteUrl;
      this.loadFilters(siteUrl);
    } else if (this.categories().length === 0 && this.tags().length === 0 && !this.loadingFilters()) {
      // Ensure filters are loaded when revisiting the same site.
      this.loadFilters(siteUrl);
    }

    this.loading.set(true);
    this.error.set('');
    this.searched.set(true);
    this.currentPage.set(page);
    this.updateQueryParams(siteUrl, page);

    this.wordpressApi
      .getPosts(siteUrl, page, 20, {
        categories: this.selectedCategoryIds(),
        tags: this.selectedTagIds(),
      })
      .subscribe({
        next: (response) => {
          if (response.posts.length === 0 && page > 1) {
            this.currentPage.set(page - 1);
            this.totalPages.set(page - 1);
            this.loading.set(false);
            this.updateQueryParams(siteUrl, page - 1);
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
            this.updateQueryParams(siteUrl, page - 1);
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

  private updateQueryParams(siteUrl: string, page: number): void {
    const categories = this.selectedCategoryIds();
    const tags = this.selectedTagIds();

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        site: siteUrl,
        page,
        categories: categories.length ? categories.join(',') : null,
        tags: tags.length ? tags.join(',') : null,
      },
      replaceUrl: true,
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
