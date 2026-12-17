import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PickerPanel } from './picker-panel';

describe('PickerPanel', () => {
  let component: PickerPanel;
  let fixture: ComponentFixture<PickerPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PickerPanel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PickerPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
