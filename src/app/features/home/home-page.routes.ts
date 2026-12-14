import {HomePageComponent} from "./pages/home-page/home-page.component";
import {Routes} from "@angular/router";
import {LandingPageComponent} from "./pages/landing-page/landing-page.component";
import { MyProfilePageComponent } from './pages/users/my-profile-page/my-profile-page.component';
import { canActivateNOTGuest } from '../../api/core/user/guards/auth.guard';
import { CardsPagePageComponent } from './pages/cards/cards-page/cards-page.component';
import { NewCardPageComponent } from './pages/cards/new-card-page/new-card-page.component';
import { CardDetailPageComponent } from './pages/cards/card-detail-page/card-detail-page.component';

export const HOME_PAGE_ROUTES: Routes = [
  {
    path: '',
    component: HomePageComponent,
    children: [
      { path: 'landing-page', component: LandingPageComponent },
      { path: 'cards', component: CardsPagePageComponent },
      { path: 'cards/:entityId', component: CardDetailPageComponent },
      { path: 'new-card', component: NewCardPageComponent },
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

