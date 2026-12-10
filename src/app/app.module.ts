import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';

@NgModule({
  declarations: [AppComponent, Header, Footer],
  imports: [BrowserModule, AppRoutingModule],
  bootstrap: [AppComponent],
})
export class AppModule {}
