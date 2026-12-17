import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatingStarsBadge } from './rating-stars';

describe('RatingStarsBadge', () => {
  let component: RatingStarsBadge;
  let fixture: ComponentFixture<RatingStarsBadge>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingStarsBadge]
    })
      .compileComponents();

    fixture = TestBed.createComponent(RatingStarsBadge);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
