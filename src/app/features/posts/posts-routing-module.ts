import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PostsPage } from './pages/posts-page/posts-page';
import { PostDetailPage } from './pages/post-detail-page/post-detail-page';

const routes: Routes = [
  {
    path: '',
    component: PostsPage,
  },
  {
    path: 'post/:id',
    component: PostDetailPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PostsRoutingModule {}

