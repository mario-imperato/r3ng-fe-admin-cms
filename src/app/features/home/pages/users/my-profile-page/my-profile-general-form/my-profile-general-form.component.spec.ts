
import {ComponentFixture, TestBed} from '@angular/core/testing';

import {MyProfileGeneralFormComponent} from './my-profile-general-form.component';

describe('MyProfileGeneralFormComponent', () => {
  let component: MyProfileGeneralFormComponent;
  let fixture: ComponentFixture<MyProfileGeneralFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MyProfileGeneralFormComponent]
    });
    fixture = TestBed.createComponent(MyProfileGeneralFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
