import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { ImageCropUpload } from './image-crop-upload';

describe('ImageCropUpload', () => {
  let component: ImageCropUpload;
  let fixture: ComponentFixture<ImageCropUpload>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageCropUpload],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImageCropUpload);
    component = fixture.componentInstance;
    // `url` is a required input; it must be set before the first change detection.
    fixture.componentRef.setInput('url', 'https://example.test/upload');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
