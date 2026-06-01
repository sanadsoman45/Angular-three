import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConstructionViewer } from './construction-viewer';

describe('ConstructionViewer', () => {
  let component: ConstructionViewer;
  let fixture: ComponentFixture<ConstructionViewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConstructionViewer],
    }).compileComponents();

    fixture = TestBed.createComponent(ConstructionViewer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
