import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { FlowCanvasComponent } from './flow-canvas.component';

describe('FlowCanvasComponent', () => {
  let fixture: ComponentFixture<FlowCanvasComponent>;
  let component: FlowCanvasComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlowCanvasComponent],
      providers: [
        provideMockStore({ initialState: { strategies: { selectedStrategy: null } } })
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FlowCanvasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default state', () => {
    expect(component).toBeDefined();
  });
});


