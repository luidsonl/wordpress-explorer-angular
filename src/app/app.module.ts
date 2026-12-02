import { NgModule } from "@angular/core";
import { AppComponent } from "./app";
import { BrowserModule } from "@angular/platform-browser";
import { RouterModule } from "@angular/router";


@NgModule({
    declarations:[
        AppComponent
    ],
    imports:[
        BrowserModule,
        RouterModule
    ],
    bootstrap: [AppComponent]
})

export class AppModule{}
