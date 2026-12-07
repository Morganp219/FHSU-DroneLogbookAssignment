import { Routes } from '@angular/router';
import { LoginPage } from './pages/login-page/login-page';
import { Homepage } from './pages/homepage/homepage';
import { authGuard } from './auth.guard';

export const routes: Routes = [
    { path: "", redirectTo: "home", pathMatch: "full" },
    { path: "login", component: LoginPage },
    { path: "home", component: Homepage, canActivate: [authGuard] },
];
