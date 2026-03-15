import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FigmaChecker } from './figma-checker';

describe('FigmaChecker', () => {
  let component: FigmaChecker;
  let fixture: ComponentFixture<FigmaChecker>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FigmaChecker],
    }).compileComponents();

    fixture = TestBed.createComponent(FigmaChecker);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
