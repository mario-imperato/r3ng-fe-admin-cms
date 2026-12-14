
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {CardDetailGeneralFormComponent} from './card-detail-general-form.component';

describe('CardDetailGeneralFormComponent', () => {
  let component: CardDetailGeneralFormComponent;
  let fixture: ComponentFixture<CardDetailGeneralFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CardDetailGeneralFormComponent]
    });
    fixture = TestBed.createComponent(CardDetailGeneralFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
