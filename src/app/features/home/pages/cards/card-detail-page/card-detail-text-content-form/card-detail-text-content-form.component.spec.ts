
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {CardDetailTextContentFormComponent} from './card-detail-text-content-form.component';

describe('CardDetailTextContentFormComponent', () => {
  let component: CardDetailTextContentFormComponent;
  let fixture: ComponentFixture<CardDetailTextContentFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CardDetailTextContentFormComponent]
    });
    fixture = TestBed.createComponent(CardDetailTextContentFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
