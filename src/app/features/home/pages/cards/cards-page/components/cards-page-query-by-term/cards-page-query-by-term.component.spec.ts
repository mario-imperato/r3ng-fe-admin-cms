import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardsPageQueryByTermComponent } from './cards-page-query-by-term.component';

describe('CardsPageQueryByTermComponent', () => {
  let component: CardsPageQueryByTermComponent;
  let fixture: ComponentFixture<CardsPageQueryByTermComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardsPageQueryByTermComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CardsPageQueryByTermComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
