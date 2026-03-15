import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JsonChecker } from './json-checker';

describe('JsonChecker', () => {
  let component: JsonChecker;
  let fixture: ComponentFixture<JsonChecker>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JsonChecker],
    }).compileComponents();

    fixture = TestBed.createComponent(JsonChecker);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
