import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyProfilePictureFormComponent } from './my-profile-picture-form.component';

describe('MyProfilePictureFormComponent', () => {
  let component: MyProfilePictureFormComponent;
  let fixture: ComponentFixture<MyProfilePictureFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyProfilePictureFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyProfilePictureFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
