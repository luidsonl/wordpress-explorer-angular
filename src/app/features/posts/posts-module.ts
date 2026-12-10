import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PostsRoutingModule } from './posts-routing-module';
import { PostsPage } from './pages/posts-page/posts-page';
import { PostDetailPage } from './pages/post-detail-page/post-detail-page';

@NgModule({
  declarations: [PostsPage, PostDetailPage],
  imports: [CommonModule, PostsRoutingModule],
})
export class PostsModule {}

