import { Routes } from '@angular/router';
import {NotFoundPageComponent} from "./features/system-pages/pages/not-found-page/not-found-page.component";
import {canActivate} from "./api/core/user/guards/auth.guard";
import {LoginPageComponent} from "./features/authid/pages/login-page/login-page.component";


// ORDER MATTERS: 'login' MUST stay before the empty-path ('') route.
// The '' route carries the auth guard and lazy-loads the whole app; keeping the
// public 'login' route first guarantees it matches /login outright, so the guard
// never runs for it. Everything under '' is guarded; login is the only public page.
// Do not reorder these entries.
export const routes: Routes = [
    {
        path: 'login',
        component: LoginPageComponent,
    },
    /*{
      path: 'home',
      component: HomePageComponent,
      canActivate: [() => canActivate({ public: false, redirectUrl: '/login' })],
    },*/
    {
        path: '',
        loadChildren: () =>
            import('./features/home/home-page.routes')
                .then(m => m.HOME_PAGE_ROUTES),
        canActivate: [() => canActivate({ public: false, roles: ['admin','manager','user'], redirectUrl: '/login' })],
    },
    {
        path: '**',
        component: NotFoundPageComponent,
    },
];
