import {HomePageComponent} from "./pages/home-page/home-page.component";
import {Routes} from "@angular/router";
import {LandingPageComponent} from "./pages/landing-page/landing-page.component";
import { MyProfilePageComponent } from './pages/users/my-profile-page/my-profile-page.component';
import { canActivateNOTGuest } from '../../api/core/user/guards/auth.guard';
import { CardsPagePageComponent } from './pages/cards/cards-page/cards-page.component';
import { NewCardPageComponent } from './pages/cards/new-card-page/new-card-page.component';
import { CardDetailPageComponent } from './pages/cards/card-detail-page/card-detail-page.component';
import { PagesPagePage } from './pages/pages/pages-page/pages-page';
import { NewPagePage } from './pages/pages/new-page-page/new-page-page';
import { PageDetailPage } from './pages/pages/page-detail-page/page-detail-page';
import { CardDupPage } from './pages/cards/card-dup-page/card-dup-page';

export const HOME_PAGE_ROUTES: Routes = [
  {
    path: '',
    component: HomePageComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'landing-page' },
      { path: 'landing-page', component: LandingPageComponent },
      { path: 'new-page', component: NewPagePage },
      { path: 'pages', component: PagesPagePage },
      { path: 'pages/:entityId', component: PageDetailPage },
      { path: 'new-card', component: NewCardPageComponent },
      { path: 'cards', component: CardsPagePageComponent },
      { path: 'cards/:entityId', component: CardDetailPageComponent },
      { path: 'cards/:entityId/dup', component: CardDupPage },
      {
        path: 'my-profile',
        component: MyProfilePageComponent,
        canActivate: [
          () =>
            canActivateNOTGuest({
              public: false,
              roles: ['requested-role'],
              redirectUrl: '/login',
            }),
        ],
      },
    ],
  },
];

