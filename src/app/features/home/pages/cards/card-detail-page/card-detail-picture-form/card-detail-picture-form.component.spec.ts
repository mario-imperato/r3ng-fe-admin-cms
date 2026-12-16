import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardDetailPictureFormComponent } from './card-detail-picture-form.component';

describe('CardDetailPictureFormComponent', () => {
  let component: CardDetailPictureFormComponent;
  let fixture: ComponentFixture<CardDetailPictureFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardDetailPictureFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardDetailPictureFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
