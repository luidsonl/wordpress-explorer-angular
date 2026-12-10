import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app';
import { CoreModule } from '@core/core-module';
import { Header } from '@app/layout/header/header';
import { Footer } from '@app/layout/footer/footer';

@NgModule({
  declarations: [AppComponent, Header, Footer],
  imports: [BrowserModule, CoreModule, AppRoutingModule],
  bootstrap: [AppComponent],
})
export class AppModule {}

